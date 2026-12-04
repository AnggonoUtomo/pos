using System.Diagnostics;
using System.IO.Compression;
using System.Net.NetworkInformation;
using System.Security.Principal;
using System.Text.Json;

namespace Pos.Setup;

internal sealed record RuntimeOptions(bool Automatic, bool Scheduler, bool Lan, bool TrustCa);

internal static class RuntimeDeployment
{
    internal static async Task VerifyIsolatedRuntime(string programRoot)
    {
        var name = "pos-runtime-qa-" + Guid.NewGuid().ToString("N");
        var root = Path.Combine(Path.GetTempPath(), name);
        using var bundle = JsonDocument.Parse(File.ReadAllText(Path.Combine(programRoot, "bundle.json")));
        var portProbe = new System.Net.Sockets.TcpListener(System.Net.IPAddress.Loopback, 0);
        portProbe.Start();
        var port = ((System.Net.IPEndPoint)portProbe.LocalEndpoint).Port;
        portProbe.Stop();
        var release = bundle.RootElement.GetProperty("release").GetString()!;
        var state = new DeploymentState { ProgramRoot = programRoot, DataRoot = root, Release = release,
            InstallationId = Guid.NewGuid().ToString("N"), Origin = "https://localhost:" + port,
            SchemaFingerprint = DeploymentState.SchemaHash(Path.Combine(programRoot, "manifests", release + ".json")) };
        Directory.CreateDirectory(root);
        Process? process = null;
        var started = false;
        try
        {
            foreach (var folder in new[] { "config", "cache/" + release, "storage/app/public", "storage/app/private", "storage/logs", "storage/framework/views", "storage/framework/cache/data", "storage/framework/sessions", "backups" })
                Directory.CreateDirectory(Path.Combine(root, folder));
            File.WriteAllText(Path.Combine(root, "config", ".env"), "APP_ENV=testing\nAPP_DEBUG=false\nAPP_KEY=base64:" + Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(32)) +
                "\nAPP_URL=" + state.Origin + "\nDB_CONNECTION=sqlite\nDB_DATABASE=:memory:\nSESSION_DRIVER=file\nSESSION_SECURE_COOKIE=true\nCACHE_STORE=file\nQUEUE_CONNECTION=sync\nLOG_CHANNEL=null\n");
            File.WriteAllText(Path.Combine(root, "storage", "app", "public", "probe.txt"), "public-media-fixture");
            File.WriteAllText(Path.Combine(root, "storage", "app", "public", "probe.php"), "<?php echo 'must-not-execute';");
            File.WriteAllText(Path.Combine(root, "backups", "probe.sql"), "private-backup-fixture");
            CertificateManager.Ensure(state, false);
            RuntimeConfiguration.WriteFiles(state, Path.Combine(programRoot, "templates"));
            await VerifyApache(state);
            var start = state.PhpProcess();
            start.FileName = state.WebPath;
            start.ArgumentList.Clear();
            foreach (var value in new[] { "-d", Path.Combine(state.RuntimePath, "apache"), "-f", state.HttpdConfig }) start.ArgumentList.Add(value);
            start.Environment["PATH"] = Path.GetDirectoryName(state.PhpPath) + ";" + Path.GetDirectoryName(state.WebPath) + ";" + Environment.GetFolderPath(Environment.SpecialFolder.System);
            process = new Process { StartInfo = start };
            started = process.Start();
            if (!started) throw new IOException("QA Apache gagal dimulai.");
            var output = process.StandardOutput.BaseStream.CopyToAsync(Stream.Null);
            var errors = process.StandardError.BaseStream.CopyToAsync(Stream.Null);
            using var ca = System.Security.Cryptography.X509Certificates.X509CertificateLoader.LoadCertificateFromFile(state.CaPath);
            using var handler = new HttpClientHandler { AllowAutoRedirect = false };
            handler.ServerCertificateCustomValidationCallback = (_, cert, _, sslErrors) =>
            {
                if (cert is null || (sslErrors & System.Net.Security.SslPolicyErrors.RemoteCertificateNameMismatch) != 0 ||
                    (sslErrors & System.Net.Security.SslPolicyErrors.RemoteCertificateNotAvailable) != 0) return false;
                using var chain = new System.Security.Cryptography.X509Certificates.X509Chain();
                chain.ChainPolicy.TrustMode = System.Security.Cryptography.X509Certificates.X509ChainTrustMode.CustomRootTrust;
                chain.ChainPolicy.CustomTrustStore.Add(ca);
                chain.ChainPolicy.RevocationMode = System.Security.Cryptography.X509Certificates.X509RevocationMode.NoCheck;
                return chain.Build(cert);
            };
            using var client = new HttpClient(handler) { BaseAddress = new Uri(state.Origin), Timeout = TimeSpan.FromSeconds(30) };
            var ready = false;
            for (var i = 0; i < 20; i++)
            {
                try { using var response = await client.GetAsync("/storage/probe.txt"); ready = response.IsSuccessStatusCode; }
                catch (HttpRequestException) { }
                catch (TaskCanceledException) { }
                if (ready) break;
                await Task.Delay(500);
            }
            if (!ready) throw new IOException("HTTPS fixture belum siap.");
            using (var login = await client.GetAsync("/login"))
            {
                if (!login.IsSuccessStatusCode) throw new InvalidDataException("Login fixture gagal pada runtime bundled.");
                var html = await login.Content.ReadAsStringAsync();
                if (!html.Contains("/build/assets/", StringComparison.Ordinal) || html.Contains("5173", StringComparison.Ordinal))
                    throw new InvalidDataException("Asset login bukan build offline.");
                if (!login.Headers.TryGetValues("Set-Cookie", out var cookies) || !cookies.Any(value => value.Contains("secure", StringComparison.OrdinalIgnoreCase)))
                    throw new InvalidDataException("Cookie fixture belum secure.");
            }
            foreach (var path in new[] { "/.env", "/backups/probe.sql", "/storage/probe.php", "/storage/../private/probe.sql" })
            {
                using var denied = await client.GetAsync(path);
                if (denied.StatusCode is not (System.Net.HttpStatusCode.Forbidden or System.Net.HttpStatusCode.NotFound))
                    throw new InvalidDataException("Private URL tidak ditolak.");
            }
            using (var home = await client.GetAsync("/"))
                if (home.StatusCode != System.Net.HttpStatusCode.Redirect || home.Headers.Location is null || new Uri(client.BaseAddress!, home.Headers.Location).AbsolutePath != "/login")
                    throw new InvalidDataException("Root tidak langsung menuju login.");
            process.Kill(true);
            await process.WaitForExitAsync();
            await Task.WhenAll(output, errors);
        }
        finally
        {
            if (process is not null) { if (started && !process.HasExited) { process.Kill(true); await process.WaitForExitAsync(); } process.Dispose(); }
            if (Path.GetDirectoryName(Path.GetFullPath(root)) == Path.TrimEndingDirectorySeparator(Path.GetFullPath(Path.GetTempPath())) && Path.GetFileName(root) == name)
            {
                PayloadVerifier.AssertNoReparsePoints(root);
                Directory.Delete(root, true);
            }
        }
    }

    internal static void RequireAdministrator()
    {
        using var user = WindowsIdentity.GetCurrent();
        if (!new WindowsPrincipal(user).IsInRole(WindowsBuiltInRole.Administrator)) throw new InvalidDataException("Buka pengelola dengan Run as administrator.");
    }

    internal static DeploymentState? Existing(string programRoot)
    {
        var marker = Path.Combine(programRoot, ".pos-installation.json");
        if (!File.Exists(marker)) return null;
        PayloadVerifier.AssertNoReparsePoints(marker);
        var state = JsonSerializer.Deserialize<DeploymentState>(File.ReadAllText(marker)) ?? throw new InvalidDataException("Ownership kosong.");
        state.Validate();
        if (!Path.GetFullPath(state.ProgramRoot).Equals(Path.GetFullPath(programRoot), StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Ownership folder instalasi tidak cocok.");
        var current = DeploymentState.Load(state.StatePath);
        if (current.InstallationId != state.InstallationId) throw new InvalidDataException("Ownership data berbeda.");
        return current;
    }

    internal static async Task InstallAsync(SetupRequest request, string programRoot, RuntimeOptions options)
    {
        RequireAdministrator();
        if (!RuntimeConfiguration.SupportsWindows(Environment.OSVersion.Version, System.Runtime.InteropServices.RuntimeInformation.OSArchitecture))
            throw new InvalidDataException("Installer memerlukan Windows 10 x64 versi 1809 (build 17763) atau lebih baru, termasuk Windows 11 x64.");
        if (!options.TrustCa) throw new InvalidDataException("Trust CA lokal diperlukan untuk HTTPS desktop. Pilih opsi trust secara eksplisit.");
        var existing = Existing(programRoot);
        var resumeFile = Path.Combine(request.DataPath, "config", "installation.json");
        if (existing is null && File.Exists(resumeFile))
        {
            existing = DeploymentState.Load(resumeFile);
            if (!existing.ProgramRoot.Equals(programRoot, StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException("Data milik instalasi lain.");
        }
        var manifest = Path.Combine(programRoot, "manifests", request.Release + ".json");
        using var bundle = JsonDocument.Parse(File.ReadAllText(Path.Combine(programRoot, "bundle.json")));
        var state = new DeploymentState { ProgramRoot = programRoot, DataRoot = existing?.DataRoot ?? request.DataPath,
            InstallationId = existing?.InstallationId ?? Guid.NewGuid().ToString("N"), Release = request.Release,
            Origin = existing?.Origin ?? request.Origin, Automatic = options.Automatic, Scheduler = options.Scheduler,
            Lan = options.Lan, SchemaFingerprint = DeploymentState.SchemaHash(manifest),
            ReleaseSequence = bundle.RootElement.GetProperty("releaseSequence").GetInt32() };
        state.Validate();
        if (existing is not null) DeploymentState.RequireCompatibleUpdate(existing, state);
        if (existing is null)
        {
            if (IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners().Any(endpoint => endpoint.Port == state.HttpsPort))
                throw new InvalidDataException("Port HTTPS dipakai aplikasi lain; pilih port lain.");
            if (RuntimeConfiguration.ServiceNames.Any(ServiceManager.Exists)) throw new InvalidDataException("Nama service POS sudah dipakai. Tidak mengambil alih.");
            await InstallationCoordinator.InitializeAsync(request);
            state.Save();
            WritePublicMarker(state);
        }
        else
        {
            PayloadVerifier.Verify(state.ApplicationPath, manifest);
            if (existing.RuntimeReady && !File.Exists(Path.Combine(existing.DataRoot, "config", "update-guard.json")))
                await PrepareUpdateAsync(programRoot, state.SchemaFingerprint, state.ReleaseSequence);
        }
        var templates = Path.Combine(programRoot, "templates");
        CertificateManager.Ensure(state, options.TrustCa);
        RuntimeConfiguration.WriteFiles(state, templates);
        var webRegistered = false;
        var schedulerRegistered = false;
        try
        {
            await VerifyApache(state);
            state.Save();
            WritePublicMarker(state);
            await Php(state, "artisan", "config:cache", "--no-interaction");
            await Php(state, "artisan", "route:cache", "--no-interaction");
            await Php(state, "artisan", "up", "--no-interaction");
            if (existing is not null && ServiceManager.Exists("PosStandaloneWeb")) ServiceManager.Reconfigure(existing, state, true);
            else { ServiceManager.Register(state, true); webRegistered = true; }
            if (state.Scheduler)
            {
                if (existing is not null && existing.Scheduler && ServiceManager.Exists("PosStandaloneScheduler")) ServiceManager.Reconfigure(existing, state, false);
                else { ServiceManager.Register(state, false); schedulerRegistered = true; }
            }
            else if (existing is not null && existing.Scheduler && ServiceManager.Exists("PosStandaloneScheduler")) ServiceManager.Remove(existing, false);
            if (existing is not null) ServiceManager.ConfigureFirewall(existing, true);
            ServiceManager.Start(state, true);
            using (var handler = new HttpClientHandler { AllowAutoRedirect = false })
            using (var client = new HttpClient(handler) { Timeout = TimeSpan.FromSeconds(5) })
            {
                var ready = false;
                for (var i = 0; i < 20; i++)
                {
                    try { using var response = await client.GetAsync(state.Origin.TrimEnd('/') + "/login"); ready = response.IsSuccessStatusCode; }
                    catch (HttpRequestException) { }
                    catch (TaskCanceledException) { }
                    if (ready) break;
                    await Task.Delay(1000);
                }
                if (!ready) throw new InvalidDataException("Login HTTPS belum siap. Periksa DNS/IP canonical dan trust TLS; tidak ada bypass sertifikat.");
            }
            ServiceManager.ConfigureFirewall(state, false);
            if (state.Scheduler) ServiceManager.Start(state, false);
            state.RuntimeReady = true;
            state.Save();
            WritePublicMarker(state);
            File.WriteAllText(Path.Combine(programRoot, "desktop", "desktop.json"), JsonSerializer.Serialize(new { origin = state.Origin }));
            var guard = Path.Combine(state.DataRoot, "config", "update-guard.json");
            if (File.Exists(guard)) File.Move(guard, guard + ".completed-" + DateTime.UtcNow.ToString("yyyyMMddHHmmss"));
        }
        catch (Exception)
        {
            // No database rollback/restore: even after health failure, transaction data must survive.
            try
            {
                if (schedulerRegistered) ServiceManager.Remove(state, false);
                if (webRegistered) ServiceManager.Remove(state, true);
                if (existing is not null)
                {
                    RestoreService(state, existing, true);
                    if (existing.Scheduler) RestoreService(state, existing, false);
                    existing.Save();
                    WritePublicMarker(existing);
                    await Php(existing, "artisan", "up", "--no-interaction");
                    ServiceManager.Start(existing, true);
                    if (existing.Scheduler && ServiceManager.Exists("PosStandaloneScheduler")) ServiceManager.Start(existing, false);
                    ServiceManager.ConfigureFirewall(existing, false);
                }
            }
            catch (Exception) { /* Leave maintenance metadata and recovery backup for the administrator. */ }
            throw new InvalidDataException("Runtime belum siap. Data/key/akun dipertahankan. Gunakan Repair instalasi yang sama; jangan inisialisasi/reset database.");
        }
    }

    internal static async Task PrepareUpdateAsync(string programRoot, string schema, int sequence)
    {
        RequireAdministrator();
        var state = Existing(programRoot) ?? throw new InvalidDataException("Instalasi existing tidak dikenali.");
        if (state.SchemaFingerprint != schema) throw new InvalidDataException("Paket mengubah schema; update ini ditolak sebelum perubahan.");
        if (sequence < state.ReleaseSequence) throw new InvalidDataException("Downgrade ditolak sebelum perubahan.");
        var guardPath = Path.Combine(state.DataRoot, "config", "update-guard.json");
        if (File.Exists(guardPath)) throw new InvalidDataException("Update sebelumnya belum ditutup. Gunakan Repair sebelum mengulang update.");
        var web = ServiceManager.Exists("PosStandaloneWeb") && ServiceManager.IsRunning(state, true);
        var scheduler = state.Scheduler && ServiceManager.Exists("PosStandaloneScheduler") && ServiceManager.IsRunning(state, false);
        try
        {
            await Php(state, "artisan", "down", "--retry=60", "--no-interaction");
            if (scheduler) ServiceManager.Stop(state, false);
            if (web) ServiceManager.Stop(state, true);
            var before = Directory.GetFiles(Path.Combine(state.DataRoot, "backups"), "pos-*.sql").ToHashSet(StringComparer.OrdinalIgnoreCase);
            await Php(state, "artisan", "pos:backup", "--no-interaction");
            var dump = Directory.GetFiles(Path.Combine(state.DataRoot, "backups"), "pos-*.sql").Single(path => !before.Contains(path));
            // Recovery includes the CA private key; it must not inherit the web service's backup access.
            var recoveryRoot = Path.Combine(state.DataRoot, "recovery");
            PayloadVerifier.AssertNoReparsePoints(recoveryRoot);
            Directory.CreateDirectory(recoveryRoot);
            var recovery = Path.Combine(recoveryRoot, "recovery-" + DateTime.UtcNow.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N")[..8] + ".zip");
            using (var zip = ZipFile.Open(recovery, ZipArchiveMode.Create))
            {
                zip.CreateEntryFromFile(dump, "database.sql");
                foreach (var directory in new[] { "config", "certificates", "storage/app/public" })
                {
                    var root = Path.Combine(state.DataRoot, directory);
                    foreach (var file in Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories))
                    {
                        PayloadVerifier.AssertNoReparsePoints(file);
                        zip.CreateEntryFromFile(file, directory.Replace('\\', '/') + "/" + Path.GetRelativePath(root, file).Replace('\\', '/'));
                    }
                }
            }
            File.WriteAllText(guardPath, JsonSerializer.Serialize(new { state.InstallationId, recovery = Path.GetFileName(recovery), state.Release, createdUtc = DateTimeOffset.UtcNow }));
        }
        catch (Exception)
        {
            await Php(state, "artisan", "up", "--no-interaction");
            if (web) ServiceManager.Start(state, true);
            if (scheduler) ServiceManager.Start(state, false);
            throw new InvalidDataException("Backup/recovery update belum berhasil. Runtime lama dipertahankan.");
        }
    }

    internal static void Uninstall(string programRoot)
    {
        RequireAdministrator();
        var state = Existing(programRoot);
        if (state is null)
        {
            if (RuntimeConfiguration.ServiceNames.Any(ServiceManager.Exists)) throw new InvalidDataException("Service ditemukan tanpa ownership. Uninstall dihentikan.");
            return;
        }
        if (state.Scheduler && ServiceManager.Exists("PosStandaloneScheduler")) ServiceManager.RequireOwned(state, false);
        if (ServiceManager.Exists("PosStandaloneWeb")) ServiceManager.RequireOwned(state, true);
        if (state.Scheduler && ServiceManager.Exists("PosStandaloneScheduler")) ServiceManager.Remove(state, false);
        if (ServiceManager.Exists("PosStandaloneWeb")) ServiceManager.Remove(state, true);
        ServiceManager.ConfigureFirewall(state, true);
        if (File.Exists(state.CaPath)) CertificateManager.RemoveTrust(state);
        // Data root, SQL, account, media, APP_KEY and all shared runtimes remain intact.
    }

    internal static async Task<string> Php(DeploymentState state, params string[] arguments)
    {
        using var process = new Process { StartInfo = state.PhpProcess(arguments) };
        if (!process.Start()) throw new IOException("PHP runtime tidak dapat dijalankan.");
        var output = process.StandardOutput.ReadToEndAsync();
        var errors = process.StandardError.ReadToEndAsync();
        using var timeout = new CancellationTokenSource(TimeSpan.FromMinutes(15));
        try { await process.WaitForExitAsync(timeout.Token); }
        catch (OperationCanceledException) { process.Kill(true); await process.WaitForExitAsync(); throw new IOException("Perintah PHP timeout."); }
        var result = await output;
        await errors;
        if (process.ExitCode != 0) throw new InvalidDataException("Perintah Laravel gagal. Periksa prasyarat; detail sensitif tidak ditampilkan.");
        return result;
    }

    private static async Task VerifyApache(DeploymentState state)
    {
        var start = state.PhpProcess();
        start.FileName = state.WebPath;
        start.ArgumentList.Clear();
        foreach (var value in new[] { "-d", Path.Combine(state.RuntimePath, "apache"), "-f", state.HttpdConfig, "-t" }) start.ArgumentList.Add(value);
        start.Environment["PATH"] = Path.GetDirectoryName(state.PhpPath) + ";" + Path.GetDirectoryName(state.WebPath) + ";" + Environment.GetFolderPath(Environment.SpecialFolder.System);
        using var process = new Process { StartInfo = start };
        if (!process.Start()) throw new IOException("Apache tidak dapat diperiksa.");
        var output = process.StandardOutput.ReadToEndAsync();
        var error = process.StandardError.ReadToEndAsync();
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));
        try { await process.WaitForExitAsync(timeout.Token); }
        catch (OperationCanceledException) { process.Kill(true); await process.WaitForExitAsync(); throw new IOException("Apache syntax check timeout."); }
        await Task.WhenAll(output, error);
        if (process.ExitCode != 0) throw new InvalidDataException("Konfigurasi Apache/PHP/TLS belum valid. Tidak memulai service.");
    }

    private static void WritePublicMarker(DeploymentState state) => File.WriteAllText(Path.Combine(state.ProgramRoot, ".pos-installation.json"), JsonSerializer.Serialize(state));

    private static void RestoreService(DeploymentState candidate, DeploymentState previous, bool web)
    {
        if (!ServiceManager.Exists(web ? "PosStandaloneWeb" : "PosStandaloneScheduler"))
        {
            if (previous.RuntimeReady) ServiceManager.Register(previous, web);
            return;
        }
        try { ServiceManager.RequireOwned(candidate, web); }
        catch (InvalidDataException) { ServiceManager.RequireOwned(previous, web); return; }
        ServiceManager.Reconfigure(candidate, previous, web);
    }
}
