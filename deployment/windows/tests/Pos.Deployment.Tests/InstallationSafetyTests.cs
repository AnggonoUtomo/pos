using Pos.Setup;

internal static class InstallationSafetyTests
{
    private static int passed;

    public static int Main()
    {
        var root = Path.Combine(Path.GetTempPath(), "pos-deployment-test-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var program = Path.Combine(root, "Program Files", "POS");
            var data = Path.Combine(root, "ProgramData", "POS");
            PreflightInput Input() => new(program, data, 8443, 3307, true, true, [], [], 0);
            Check("Windows 10 1809 and later x64 accepted, legacy builds and other architectures rejected", () =>
            {
                foreach (var build in new[] { 17763, 19045, 22000, 26100 })
                    Require(RuntimeConfiguration.SupportsWindows(new Version(10, 0, build), System.Runtime.InteropServices.Architecture.X64));
                foreach (var version in new[] { new Version(6, 2, 9200), new Version(6, 3, 9600), new Version(10, 0, 10240), new Version(10, 0, 17762) })
                    Require(!RuntimeConfiguration.SupportsWindows(version, System.Runtime.InteropServices.Architecture.X64));
                foreach (var architecture in new[] { System.Runtime.InteropServices.Architecture.X86, System.Runtime.InteropServices.Architecture.Arm64 })
                    Require(!RuntimeConfiguration.SupportsWindows(new Version(10, 0, 26100), architecture));
            });
            Check("empty paths accepted without creating them", () =>
            {
                Require(RuntimeConfiguration.Check(Input()).Count == 0);
                Require(!Directory.Exists(program) && !Directory.Exists(data));
            });
            Check("non-admin and unsupported OS rejected", () =>
                Require(RuntimeConfiguration.Check(Input() with { IsAdministrator = false, IsSupportedWindows = false }).Count == 2));
            Check("invalid, same and busy ports rejected", () =>
            {
                Require(RuntimeConfiguration.Check(Input() with { HttpsPort = 0 }).Count > 0);
                Require(RuntimeConfiguration.Check(Input() with { DatabasePort = 8443 }).Count > 0);
                Require(RuntimeConfiguration.Check(Input() with { BusyPorts = [8443] }).Count > 0);
            });
            Check("existing service cannot be taken over", () =>
                Require(RuntimeConfiguration.Check(Input() with { ExistingServices = ["posstandaloneweb"] }).Count > 0));
            Check("manual database listener is not an installer port conflict", () =>
                Require(RuntimeConfiguration.Check(Input() with { BusyPorts = [3307] }).Count == 0));
            Check("manual database service is not owned by POS", () =>
            {
                Require(!RuntimeConfiguration.ServiceNames.Contains("PosStandaloneDatabase", StringComparer.OrdinalIgnoreCase));
                Require(RuntimeConfiguration.Check(Input() with { ExistingServices = ["MySQL84", "PosStandaloneDatabase"] }).Count == 0);
            });
            Check("a file cannot be used as a parent directory", () =>
            {
                var file = Path.Combine(root, "not-a-directory");
                File.WriteAllText(file, "keep");
                Require(RuntimeConfiguration.Check(Input() with { DataPath = Path.Combine(file, "data") }).Count > 0);
                Require(File.ReadAllText(file) == "keep");
            });
            Check("nested or relative destinations rejected", () =>
            {
                Require(RuntimeConfiguration.Check(Input() with { DataPath = Path.Combine(program, "data") }).Count > 0);
                Require(RuntimeConfiguration.Check(Input() with { DataPath = "relative" }).Count > 0);
                Require(RuntimeConfiguration.Check(Input() with { DataPath = Path.GetPathRoot(data)! }).Count > 0);
                Require(RuntimeConfiguration.Check(Input() with { DataPath = @"\\server\share\POS" }).Count > 0);
            });
            Check("existing data and destination files stay untouched", () =>
            {
                Directory.CreateDirectory(data);
                var sentinel = Path.Combine(data, "keep.txt");
                File.WriteAllText(sentinel, "keep");
                Require(RuntimeConfiguration.Check(Input()).Count > 0);
                Require(File.ReadAllText(sentinel) == "keep");
                File.WriteAllText(Path.Combine(root, "file"), "keep");
                Require(RuntimeConfiguration.Check(Input() with { ProgramPath = Path.Combine(root, "file") }).Count > 0);
            });
            PayloadTests.Run(root);
            Check("desktop only accepts HTTPS canonical origin and never private/local protocols", () =>
            {
                Require(DesktopPolicy.Allows("https://pos-shop.test:8443", "https://pos-shop.test:8443/login"));
                Require(!DesktopPolicy.Allows("https://pos-shop.test:8443", "https://evil.test/login"));
                Require(!DesktopPolicy.Allows("https://pos-shop.test:8443", "http://pos-shop.test:8443/login"));
                Require(!DesktopPolicy.Allows("https://pos-shop.test:8443", "file:///C:/secret"));
                Require(!DesktopPolicy.Allows("https://pos-shop.test:8443", "javascript:alert(1)"));
            });
            Check("deployment state rejects traversal, unrelated data root and invalid identity", () =>
            {
                var state = new DeploymentState { InstallationId = Guid.NewGuid().ToString("N"), ProgramRoot = program,
                    DataRoot = Path.Combine(root, "data-final"), Release = "f0b2b44a1234", Origin = "https://pos-shop.test:8443",
                    SchemaFingerprint = new string('a', 64) };
                state.Validate();
                Require(state.ApplicationPath.EndsWith(Path.Combine("releases", state.Release)));
                state.Release = "../escape";
                Reject(state.Validate);
                state.Release = "f0b2b44a1234";
                state.DataRoot = Path.Combine(program, "data");
                Reject(state.Validate);
            });
            var installation = new DeploymentState { InstallationId = Guid.NewGuid().ToString("N"), ProgramRoot = program,
                DataRoot = Path.Combine(root, "fixture-data"), Release = "f0b2b44a1234", Origin = "https://localhost:8443",
                SchemaFingerprint = new string('a', 64), ReleaseSequence = 200 };
            Check("repair/update rejects downgrade, schema changes and foreign installation", () =>
            {
                DeploymentState Copy() => System.Text.Json.JsonSerializer.Deserialize<DeploymentState>(System.Text.Json.JsonSerializer.Serialize(installation))!;
                var next = Copy();
                next.ReleaseSequence++;
                DeploymentState.RequireCompatibleUpdate(installation, next);
                next.ReleaseSequence = 199;
                Reject(() => DeploymentState.RequireCompatibleUpdate(installation, next));
                next = Copy(); next.SchemaFingerprint = new string('b', 64);
                Reject(() => DeploymentState.RequireCompatibleUpdate(installation, next));
                next = Copy(); next.InstallationId = Guid.NewGuid().ToString("N");
                Reject(() => DeploymentState.RequireCompatibleUpdate(installation, next));
            });
            Check("private PHP environment cannot inherit a store credential or builder cache", () =>
            {
                var old = Environment.GetEnvironmentVariable("DB_PASSWORD");
                try
                {
                    Environment.SetEnvironmentVariable("DB_PASSWORD", "synthetic-only");
                    var start = installation.PhpProcess("artisan", "schedule:run");
                    Require(!start.Environment.ContainsKey("DB_PASSWORD"));
                    Require(start.Environment["POS_STANDALONE"] == "1");
                    Require(start.ArgumentList.Contains(installation.PhpConfig));
                    Require(start.CreateNoWindow && !start.UseShellExecute);
                }
                finally { Environment.SetEnvironmentVariable("DB_PASSWORD", old); }
            });
            Check("runtime template exposes public/media only and denies executable uploads", () =>
            {
                RuntimeConfiguration.WriteFiles(installation, Path.GetFullPath(Directory.Exists("deployment/windows/config") ? "deployment/windows/config" : "config"));
                var httpd = File.ReadAllText(installation.HttpdConfig);
                var php = File.ReadAllText(installation.PhpConfig);
                Require(!httpd.Contains("{{") && !php.Contains("{{"));
                Require(httpd.Contains("Listen 127.0.0.1:8443") && httpd.Contains("Require all denied"));
                Require(httpd.Contains("Alias /storage") && httpd.Contains("phar|cgi"));
                Require(php.Contains("display_errors=Off") && php.Contains("extension=pdo_mysql"));
            });
            Check("unique local CA signs matching TLS leaf without touching Windows trust", () =>
            {
                CertificateManager.Ensure(installation, false);
                using var ca = System.Security.Cryptography.X509Certificates.X509CertificateLoader.LoadCertificateFromFile(installation.CaPath);
                using var leaf = System.Security.Cryptography.X509Certificates.X509Certificate2.CreateFromPemFile(
                    Path.Combine(installation.DataRoot, "certificates", "server.crt"), Path.Combine(installation.DataRoot, "certificates", "server.key"));
                using var chain = new System.Security.Cryptography.X509Certificates.X509Chain();
                chain.ChainPolicy.TrustMode = System.Security.Cryptography.X509Certificates.X509ChainTrustMode.CustomRootTrust;
                chain.ChainPolicy.CustomTrustStore.Add(ca);
                chain.ChainPolicy.RevocationMode = System.Security.Cryptography.X509Certificates.X509RevocationMode.NoCheck;
                Require(chain.Build(leaf));
                Require(leaf.GetNameInfo(System.Security.Cryptography.X509Certificates.X509NameType.DnsName, false) == "localhost");
                Require(leaf.HasPrivateKey && ca.Subject.Contains(installation.InstallationId));
                var before = File.ReadAllBytes(installation.CaPath);
                CertificateManager.Ensure(installation, false);
                Require(before.SequenceEqual(File.ReadAllBytes(installation.CaPath)));
            });
            Check("wizard input requires HTTPS, distinct accounts and a strong owner password", () =>
            {
                var request = new SetupRequest { Origin = "http://pos.test", Database = "mysql" };
                Reject(() => InstallationCoordinator.Validate(request));
                request = new SetupRequest { Origin = "https://pos-shop.test:8443", Database = "pos_shop",
                    WebUser = "pos_web", WebPassword = "synthetic-only", MaintenanceUser = "pos_migrate",
                    MaintenancePassword = "synthetic-only", OwnerName = "Pemilik", OwnerEmail = "owner@example.test",
                    OwnerPassword = "synthetic-owner-123", OwnerConfirmation = "synthetic-owner-123" };
                InstallationCoordinator.Validate(request);
                Require(!request.ToString()!.Contains(request.OwnerPassword));
                request.Origin = "https://pos.test/path";
                Reject(() => InstallationCoordinator.Validate(request));
                request.Origin = "https://pos.test";
                request.WebUser = request.MaintenanceUser;
                Reject(() => InstallationCoordinator.Validate(request));
            });
            Check("environment values are quoted and cannot inject extra settings", () =>
            {
                Require(InstallationCoordinator.QuoteEnvironment("a$\"b\\c") == "\"a\\$\\\"b\\\\c\"");
                Reject(() => InstallationCoordinator.QuoteEnvironment("value\nAPP_DEBUG=true"));
            });
            Console.WriteLine($"PASS: {passed} kasus; tidak ada service/database/registry yang diubah.");
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine("FAIL: " + error.Message);
            return 1;
        }
        finally
        {
            // Only remove the random directory created by this test process.
            if (Path.GetFileName(root).StartsWith("pos-deployment-test-", StringComparison.Ordinal))
                Directory.Delete(root, true);
        }
    }

    internal static void Check(string name, Action test)
    {
        try { test(); passed++; }
        catch (Exception error) { throw new InvalidOperationException(name + ": " + error.Message, error); }
    }

    internal static void Require(bool condition)
    {
        if (!condition) throw new InvalidOperationException("assertion failed");
    }

    internal static void Reject(Action action)
    {
        try { action(); }
        catch (InvalidDataException) { return; }
        throw new InvalidOperationException("unsafe input was accepted");
    }
}
