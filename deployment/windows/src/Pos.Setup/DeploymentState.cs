using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Pos.Setup;

public sealed class DeploymentState
{
    public string InstallationId { get; set; } = "";
    public string ProgramRoot { get; set; } = "";
    public string DataRoot { get; set; } = "";
    public string Release { get; set; } = "";
    public string Origin { get; set; } = "";
    public string SchemaFingerprint { get; set; } = "";
    public bool Automatic { get; set; }
    public bool Scheduler { get; set; }
    public bool Lan { get; set; }
    public bool RuntimeReady { get; set; }
    public int ReleaseSequence { get; set; }
    public string ApplicationPath => Path.Combine(ProgramRoot, "releases", Release);
    public string RuntimePath => Path.Combine(ProgramRoot, "runtime", Release);
    public string StatePath => Path.Combine(DataRoot, "config", "installation.json");
    public string PhpPath => Path.Combine(RuntimePath, "php", "php.exe");
    public string WebPath => Path.Combine(RuntimePath, "apache", "bin", "httpd.exe");
    public string HostPath => Path.Combine(RuntimePath, "host", "Pos.Scheduler.exe");
    public string HttpdConfig => Path.Combine(DataRoot, "config", "httpd-" + Release + ".conf");
    public string PhpConfig => Path.Combine(DataRoot, "config", "php", Release, "php.ini");
    public string CaPath => Path.Combine(DataRoot, "certificates", "POS-CA.cer");
    public string Ownership => "POS:" + InstallationId;
    public int HttpsPort => new Uri(Origin).Port;

    public void Validate()
    {
        if (!Guid.TryParseExact(InstallationId, "N", out _) || !Regex.IsMatch(Release, "^[a-f0-9]{12,40}$") ||
            !Regex.IsMatch(SchemaFingerprint, "^[a-f0-9]{64}$"))
            throw new InvalidDataException("Metadata instalasi/rilis tidak valid.");
        foreach (var path in new[] { ProgramRoot, DataRoot })
        {
            if (!Path.IsPathFullyQualified(path) || path.StartsWith(@"\\", StringComparison.Ordinal) ||
                path.Any(char.IsControl) || path.Contains('"') || path.IndexOf(':', 2) >= 0 ||
                path.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar).Any(p => p is "." or ".." || p.EndsWith('.') || p.EndsWith(' ')) ||
                Path.TrimEndingDirectorySeparator(path) == Path.TrimEndingDirectorySeparator(Path.GetPathRoot(path)!))
                throw new InvalidDataException("Path instalasi harus lokal absolut tanpa traversal.");
            PayloadVerifier.AssertNoReparsePoints(path);
        }
        var program = Path.TrimEndingDirectorySeparator(Path.GetFullPath(ProgramRoot));
        var data = Path.TrimEndingDirectorySeparator(Path.GetFullPath(DataRoot));
        if (program.Equals(data, StringComparison.OrdinalIgnoreCase) ||
            program.StartsWith(data + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) ||
            data.StartsWith(program + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Data dan binary harus terpisah.");
        if (!Uri.TryCreate(Origin, UriKind.Absolute, out var origin) || origin.Scheme != "https" ||
            origin.Port is < 1024 or > 65535 || origin.AbsolutePath != "/" || origin.UserInfo != "" ||
            origin.Query != "" || origin.Fragment != "")
            throw new InvalidDataException("Gunakan origin HTTPS toko dengan port 1024-65535.");
    }

    public static DeploymentState Load(string path)
    {
        PayloadVerifier.AssertNoReparsePoints(path);
        var state = JsonSerializer.Deserialize<DeploymentState>(File.ReadAllText(path)) ?? throw new InvalidDataException("Metadata kosong.");
        state.Validate();
        if (!Path.GetFullPath(path).Equals(Path.GetFullPath(state.StatePath), StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException("Lokasi metadata berbeda dari ownership data root.");
        return state;
    }

    public void Save()
    {
        Validate();
        var temporary = StatePath + "." + Guid.NewGuid().ToString("N") + ".tmp";
        File.WriteAllText(temporary, JsonSerializer.Serialize(this));
        File.Move(temporary, StatePath, true);
    }

    public static string SchemaHash(string manifestPath)
    {
        var manifest = JsonSerializer.Deserialize<PayloadManifest>(File.ReadAllText(manifestPath), PayloadVerifier.JsonOptions)
            ?? throw new InvalidDataException("Manifest kosong.");
        var migrations = manifest.Files.Where(file => file.Path.Contains("/Migrations/", StringComparison.Ordinal) ||
            file.Path.StartsWith("database/migrations/", StringComparison.Ordinal)).OrderBy(file => file.Path, StringComparer.Ordinal);
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(string.Join("\n", migrations.Select(file => file.Path + ":" + file.Sha256))))).ToLowerInvariant();
    }

    public static void RequireCompatibleUpdate(DeploymentState previous, DeploymentState next)
    {
        previous.Validate();
        next.Validate();
        if (previous.InstallationId != next.InstallationId || previous.SchemaFingerprint != next.SchemaFingerprint ||
            previous.ReleaseSequence > next.ReleaseSequence ||
            !Path.GetFullPath(previous.ProgramRoot).Equals(Path.GetFullPath(next.ProgramRoot), StringComparison.OrdinalIgnoreCase) ||
            !Path.GetFullPath(previous.DataRoot).Equals(Path.GetFullPath(next.DataRoot), StringComparison.OrdinalIgnoreCase) ||
            previous.Origin != next.Origin)
            throw new InvalidDataException("Update ownership/origin/schema berbeda atau downgrade. Tidak mengubah database.");
    }

    public ProcessStartInfo PhpProcess(params string[] arguments)
    {
        Validate();
        var start = new ProcessStartInfo(PhpPath) { WorkingDirectory = ApplicationPath, UseShellExecute = false,
            CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true };
        foreach (var key in start.Environment.Keys.ToArray())
            if (Regex.IsMatch(key, "^(APP_|DB_|POS_|MYSQL_|VITE_|CACHE_|SESSION_|QUEUE_|LOG_|LARAVEL_|PHPRC|PHP_INI_SCAN_DIR)", RegexOptions.IgnoreCase))
                start.Environment.Remove(key);
        start.Environment["POS_STANDALONE"] = "1";
        start.Environment["POS_DATA_ROOT"] = DataRoot;
        start.Environment["POS_RELEASE_ID"] = Release;
        start.Environment["APP_ENV"] = "production";
        start.Environment["APP_DEBUG"] = "false";
        start.ArgumentList.Add("-c");
        start.ArgumentList.Add(PhpConfig);
        foreach (var argument in arguments) start.ArgumentList.Add(argument);
        return start;
    }
}
