using System.Diagnostics;
using System.Net.Mail;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Pos.Setup;

// Deliberately not a record: generated ToString must never render credentials.
public sealed class SetupRequest
{
    public string ApplicationPath { get; set; } = "";
    public string ManifestPath { get; set; } = "";
    public string PhpPath { get; set; } = "";
    public string DataPath { get; set; } = "";
    public string Release { get; set; } = "";
    public string Origin { get; set; } = "";
    public int Port { get; set; } = 3306;
    public string Database { get; set; } = "";
    public string MysqlPath { get; set; } = "";
    public string MysqldumpPath { get; set; } = "";
    public string MaintenanceUser { get; set; } = "";
    public string MaintenancePassword { get; set; } = "";
    public string WebUser { get; set; } = "";
    public string WebPassword { get; set; } = "";
    public string OwnerName { get; set; } = "";
    public string OwnerEmail { get; set; } = "";
    public string OwnerPassword { get; set; } = "";
    public string OwnerConfirmation { get; set; } = "";
}

public static class InstallationCoordinator
{
    public static void Validate(SetupRequest input)
    {
        if (!Uri.TryCreate(input.Origin, UriKind.Absolute, out var origin) || origin.Scheme != "https" ||
            !string.IsNullOrEmpty(origin.UserInfo) || origin.AbsolutePath != "/" ||
            !string.IsNullOrEmpty(origin.Query) || !string.IsNullOrEmpty(origin.Fragment))
            throw new InvalidDataException("Origin harus HTTPS tanpa path, user, query atau fragment.");
        if (!Regex.IsMatch(input.Database, "^[a-z][a-z0-9_]{2,63}$") ||
            new[] { "mysql", "information_schema", "performance_schema", "sys" }.Contains(input.Database) ||
            input.Port is < 1024 or > 65535)
            throw new InvalidDataException("Nama database/port lokal tidak valid.");
        foreach (var account in new[] { (input.WebUser, input.WebPassword), (input.MaintenanceUser, input.MaintenancePassword) })
            if (!Regex.IsMatch(account.Item1, "^[a-zA-Z][a-zA-Z0-9_]{1,31}$") || account.Item1.Equals("root", StringComparison.OrdinalIgnoreCase) ||
                string.IsNullOrEmpty(account.Item2) || account.Item2.Length > 256 || account.Item2.Any(char.IsControl))
                throw new InvalidDataException("Gunakan akun khusus berpassword, bukan root.");
        if (input.WebUser == input.MaintenanceUser)
            throw new InvalidDataException("Akun web dan maintenance harus berbeda.");
        if (string.IsNullOrWhiteSpace(input.OwnerName) || input.OwnerName.Trim().Length > 255 ||
            !MailAddress.TryCreate(input.OwnerEmail, out var email) || email.Address != input.OwnerEmail ||
            input.OwnerEmail.Length > 255 || input.OwnerPassword.Length < 12 ||
            Encoding.UTF8.GetByteCount(input.OwnerPassword) > 72 || input.OwnerPassword.Contains('\0') ||
            input.OwnerPassword != input.OwnerConfirmation)
            throw new InvalidDataException("Profil pemilik/password belum valid: minimal 12 karakter, maksimal 72 byte dan konfirmasi sama.");
    }

    public static string QuoteEnvironment(string value)
    {
        if (value.Any(char.IsControl)) throw new InvalidDataException("Nilai konfigurasi mengandung karakter kontrol.");
        return "\"" + value.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("$", "\\$") + "\"";
    }

    private static Dictionary<string, object> DatabaseInput(SetupRequest input) => new()
    {
        ["host"] = "127.0.0.1", ["port"] = input.Port, ["database"] = input.Database,
        ["maintenance"] = new { username = input.MaintenanceUser, password = input.MaintenancePassword },
        ["web"] = new { username = input.WebUser, password = input.WebPassword },
        ["mysql"] = input.MysqlPath, ["mysqldump"] = input.MysqldumpPath
    };

    public static async Task CheckAsync(SetupRequest input, CancellationToken cancellation = default)
    {
        Validate(input);
        foreach (var path in new[] { input.ApplicationPath, input.ManifestPath, input.PhpPath, input.DataPath,
            input.MysqlPath, input.MysqldumpPath })
        {
            if (!Path.IsPathFullyQualified(path) || path.StartsWith(@"\\", StringComparison.Ordinal) ||
                path.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar).Any(part => part is "." or ".." || part.EndsWith('.') || part.EndsWith(' ')) ||
                path.IndexOf(':', 2) >= 0)
                throw new InvalidDataException("Pilih path lokal absolut tanpa traversal/alternate stream.");
            PayloadVerifier.AssertNoReparsePoints(path);
        }
        var application = Path.TrimEndingDirectorySeparator(Path.GetFullPath(input.ApplicationPath));
        var data = Path.TrimEndingDirectorySeparator(Path.GetFullPath(input.DataPath));
        if (data == Path.TrimEndingDirectorySeparator(Path.GetPathRoot(data)!) || application.Equals(data, StringComparison.OrdinalIgnoreCase) ||
            data.StartsWith(application + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) ||
            application.StartsWith(data + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) ||
            File.Exists(data) || (Directory.Exists(data) && Directory.EnumerateFileSystemEntries(data).Any()))
            throw new InvalidDataException("Folder data harus baru, kosong dan terpisah dari aplikasi.");
        if (!Regex.IsMatch(input.Release, "^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$"))
            throw new InvalidDataException("Identifier rilis tidak valid.");
        PayloadVerifier.Verify(application, input.ManifestPath);
        var result = await RunPhpAsync(input, ["deployment/windows/scripts/setup-database.php", "--check"], DatabaseInput(input), false, cancellation);
        RequireSuccess(result, "databaseConnectionVerified");
    }

    public static async Task InitializeAsync(SetupRequest input, CancellationToken cancellation = default)
    {
        if (!OperatingSystem.IsWindows()) throw new PlatformNotSupportedException("Wizard ini hanya untuk Windows.");
        await CheckAsync(input, cancellation);
        var root = Path.GetFullPath(input.DataPath);
        // Atomic reservation: never reuse an existing directory, even an empty one checked earlier.
        if (Directory.Exists(root) || File.Exists(root)) throw new InvalidDataException("Tujuan data sudah ada. Pilih direktori baru.");
        using var identity = WindowsIdentity.GetCurrent();
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(true, false);
        foreach (var sid in new[] { identity.User!, new SecurityIdentifier(WellKnownSidType.LocalSystemSid, null),
            new SecurityIdentifier(WellKnownSidType.BuiltinAdministratorsSid, null) })
            security.AddAccessRule(new FileSystemAccessRule(sid, FileSystemRights.FullControl,
                InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit, PropagationFlags.None, AccessControlType.Allow));
        new DirectoryInfo(root).Create(security);
        using (var marker = new FileStream(Path.Combine(root, ".setup-in-progress"), FileMode.CreateNew, FileAccess.Write, FileShare.None))
        {
            marker.Write(Encoding.ASCII.GetBytes(Guid.NewGuid().ToString("N")));
            marker.Flush(true);
        }
        foreach (var directory in new[] { "config", "backups", "storage/app/private", "storage/app/public",
            "storage/framework/cache/data", "storage/framework/sessions", "storage/framework/views", "storage/logs", "cache/" + input.Release })
            Directory.CreateDirectory(Path.Combine(root, directory));
        var values = new Dictionary<string, string>
        {
            ["APP_NAME"] = "POS", ["APP_ENV"] = "production", ["APP_DEBUG"] = "false",
            ["APP_KEY"] = "base64:" + Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)),
            ["APP_URL"] = input.Origin.TrimEnd('/'), ["APP_TIMEZONE"] = "Asia/Jakarta",
            ["DB_CONNECTION"] = "mysql", ["DB_HOST"] = "127.0.0.1", ["DB_PORT"] = input.Port.ToString(System.Globalization.CultureInfo.InvariantCulture),
            ["DB_DATABASE"] = input.Database, ["DB_USERNAME"] = input.WebUser, ["DB_PASSWORD"] = input.WebPassword,
            ["CACHE_STORE"] = "database", ["SESSION_DRIVER"] = "database", ["SESSION_SECURE_COOKIE"] = "true",
            ["SESSION_HTTP_ONLY"] = "true", ["SESSION_SAME_SITE"] = "lax", ["QUEUE_CONNECTION"] = "sync",
            ["LOG_CHANNEL"] = "single", ["POS_MYSQL_PATH"] = input.MysqlPath.Replace('\\', '/'),
            ["POS_MYSQLDUMP_PATH"] = input.MysqldumpPath.Replace('\\', '/')
        };
        var environment = string.Join("\n", values.Select(pair => pair.Key + "=" + QuoteEnvironment(pair.Value))) + "\n";
        using (var file = new FileStream(Path.Combine(root, "config", ".env"), FileMode.CreateNew, FileAccess.Write, FileShare.None))
        {
            file.Write(Encoding.UTF8.GetBytes(environment));
            file.Flush(true);
        }
        var result = await RunPhpAsync(input, ["deployment/windows/scripts/setup-database.php", "--initialize"], DatabaseInput(input), true, cancellation);
        RequireSuccess(result, "initializationPerformed");
        await RunPhpAsync(input, ["artisan", "identity:initialize-owner", "--stdin", "--no-interaction"], new
        {
            name = input.OwnerName, email = input.OwnerEmail, password = input.OwnerPassword, password_confirmation = input.OwnerConfirmation
        }, true, cancellation);
        File.Move(Path.Combine(root, ".setup-in-progress"), Path.Combine(root, ".setup-complete"), false);
    }

    private static void RequireSuccess(string output, string field)
    {
        using var result = JsonDocument.Parse(output);
        if (result.RootElement.GetProperty("status").GetString() != "PASS" || !result.RootElement.GetProperty(field).GetBoolean())
            throw new InvalidDataException("Helper belum memverifikasi tahap setup.");
    }

    private static async Task<string> RunPhpAsync(SetupRequest input, string[] arguments, object payload, bool standalone, CancellationToken cancellation)
    {
        var start = new ProcessStartInfo(input.PhpPath) { WorkingDirectory = input.ApplicationPath, UseShellExecute = false,
            CreateNoWindow = true, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
            StandardInputEncoding = new UTF8Encoding(false), StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8 };
        // The ZIP runtime has no machine php.ini; never inherit the builder/Laragon configuration.
        start.ArgumentList.Add("-n");
        start.ArgumentList.Add("-d");
        start.ArgumentList.Add("extension_dir=" + Path.Combine(Path.GetDirectoryName(input.PhpPath)!, "ext"));
        foreach (var extension in new[] { "bz2", "curl", "fileinfo", "gd", "intl", "mbstring", "mysqli", "openssl", "pdo_mysql", "zip" })
        {
            start.ArgumentList.Add("-d");
            start.ArgumentList.Add("extension=" + extension);
        }
        start.ArgumentList.Add("-d");
        start.ArgumentList.Add("display_errors=0");
        start.ArgumentList.Add("-d");
        start.ArgumentList.Add("log_errors=0");
        foreach (var key in start.Environment.Keys.ToArray())
            if (Regex.IsMatch(key, "^(APP_|DB_|VITE_|POS_|MYSQL_|CACHE_|SESSION_|QUEUE_|MAIL_|LOG_|LARAVEL_)", RegexOptions.IgnoreCase))
                start.Environment.Remove(key);
        start.Environment["APP_ENV"] = "production";
        start.Environment["APP_DEBUG"] = "false";
        start.Environment["LOG_CHANNEL"] = "null";
        if (standalone)
        {
            start.Environment["POS_STANDALONE"] = "1";
            start.Environment["POS_DATA_ROOT"] = input.DataPath;
            start.Environment["POS_RELEASE_ID"] = input.Release;
        }
        foreach (var argument in arguments) start.ArgumentList.Add(argument);
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellation);
        timeout.CancelAfter(TimeSpan.FromMinutes(15));
        using var process = new Process { StartInfo = start };
        try
        {
            if (!process.Start()) throw new InvalidDataException("Proses setup tidak dapat dimulai.");
            var output = process.StandardOutput.ReadToEndAsync(timeout.Token);
            var errors = process.StandardError.ReadToEndAsync(timeout.Token);
            await process.StandardInput.WriteAsync(JsonSerializer.Serialize(payload).AsMemory(), timeout.Token);
            process.StandardInput.Close();
            await process.WaitForExitAsync(timeout.Token);
            var text = await output;
            await errors;
            if (process.ExitCode != 0 || text.Length > 65536)
                throw new InvalidDataException("Setup ditolak. Periksa prasyarat MySQL 8.4/grant/database kosong. Data parsial dipertahankan; jangan reset database.");
            return text;
        }
        catch (OperationCanceledException)
        {
            if (!process.HasExited) process.Kill(true);
            await process.WaitForExitAsync(CancellationToken.None);
            throw new InvalidDataException("Setup terhenti/timeout. Pertahankan data parsial untuk pemeriksaan admin.");
        }
    }
}
