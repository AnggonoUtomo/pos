using System.Diagnostics;
using System.Security.AccessControl;
using System.Security.Principal;
using System.ServiceProcess;
using Microsoft.Win32;

namespace Pos.Setup;

internal static class ServiceManager
{
    internal static string Image(DeploymentState state, bool web) => "\"" + state.HostPath + "\" " + (web ? "--web" : "--scheduler") + " \"" + state.StatePath + "\"";

    internal static bool Exists(string name)
    {
        using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services\" + name);
        return key is not null;
    }

    internal static void RequireOwned(DeploymentState state, bool web)
    {
        var name = web ? "PosStandaloneWeb" : "PosStandaloneScheduler";
        using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services\" + name);
        if (key is null || !string.Equals(key.GetValue("ImagePath") as string, Image(state, web), StringComparison.OrdinalIgnoreCase) ||
            !string.Equals(key.GetValue("Description") as string, state.Ownership, StringComparison.Ordinal))
            throw new InvalidDataException("Service bukan milik instalasi ini. Tidak diambil alih.");
    }

    internal static void Register(DeploymentState state, bool web)
    {
        var name = web ? "PosStandaloneWeb" : "PosStandaloneScheduler";
        if (Exists(name)) throw new InvalidDataException("Nama service sudah digunakan. Gunakan Repair milik instalasi ini.");
        Run("create", name, "binPath=", Image(state, web), "start=", state.Automatic ? "auto" : "demand",
            "obj=", @"NT SERVICE\" + name, "DisplayName=", web ? "POS Standalone Web" : "POS Laravel Scheduler");
        Run("description", name, state.Ownership);
        Run("failure", name, "reset=", "86400", "actions=", "restart/60000/restart/60000/restart/120000");
        Run("failureflag", name, "1");
        GrantAccess(state, name, web);
    }

    internal static void Reconfigure(DeploymentState old, DeploymentState next, bool web)
    {
        RequireOwned(old, web);
        var name = web ? "PosStandaloneWeb" : "PosStandaloneScheduler";
        Stop(old, web);
        Run("config", name, "binPath=", Image(next, web), "start=", next.Automatic ? "auto" : "demand");
        GrantAccess(next, name, web);
    }

    internal static void Start(DeploymentState state, bool web)
    {
        RequireOwned(state, web);
        using var service = new ServiceController(web ? "PosStandaloneWeb" : "PosStandaloneScheduler");
        if (service.Status == ServiceControllerStatus.Running) return;
        service.Start();
        service.WaitForStatus(ServiceControllerStatus.Running, TimeSpan.FromSeconds(30));
    }

    internal static bool IsRunning(DeploymentState state, bool web)
    {
        RequireOwned(state, web);
        using var service = new ServiceController(web ? "PosStandaloneWeb" : "PosStandaloneScheduler");
        return service.Status == ServiceControllerStatus.Running;
    }

    internal static void Stop(DeploymentState state, bool web)
    {
        RequireOwned(state, web);
        using var service = new ServiceController(web ? "PosStandaloneWeb" : "PosStandaloneScheduler");
        if (service.Status == ServiceControllerStatus.Stopped) return;
        service.Stop();
        service.WaitForStatus(ServiceControllerStatus.Stopped, TimeSpan.FromSeconds(45));
    }

    internal static void Remove(DeploymentState state, bool web)
    {
        RequireOwned(state, web);
        Stop(state, web);
        Run("delete", web ? "PosStandaloneWeb" : "PosStandaloneScheduler");
    }

    private static void Run(params string[] arguments)
    {
        using var process = new Process { StartInfo = new ProcessStartInfo(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System), "sc.exe"))
            { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true } };
        foreach (var argument in arguments) process.StartInfo.ArgumentList.Add(argument);
        if (!process.Start()) throw new IOException("Tidak dapat mengelola service POS.");
        var output = process.StandardOutput.ReadToEndAsync();
        var error = process.StandardError.ReadToEndAsync();
        if (!process.WaitForExit(45000)) { process.Kill(true); throw new IOException("Kontrol service timeout."); }
        Task.WhenAll(output, error).GetAwaiter().GetResult();
        if (process.ExitCode != 0) throw new IOException("Windows menolak konfigurasi service POS. Data tidak dihapus.");
    }

    private static void GrantAccess(DeploymentState state, string name, bool web)
    {
        var sid = (SecurityIdentifier)new NTAccount(@"NT SERVICE\" + name).Translate(typeof(SecurityIdentifier));
        void DirectoryGrant(string path, FileSystemRights rights, bool inherit)
        {
            var directory = new DirectoryInfo(path);
            var acl = directory.GetAccessControl();
            acl.SetAccessRule(new FileSystemAccessRule(sid, rights,
                inherit ? InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit : InheritanceFlags.None,
                PropagationFlags.None, AccessControlType.Allow));
            directory.SetAccessControl(acl);
        }
        DirectoryGrant(state.DataRoot, FileSystemRights.ReadAndExecute, false);
        DirectoryGrant(Path.Combine(state.DataRoot, "config"), FileSystemRights.ReadAndExecute, true);
        foreach (var folder in new[] { "storage", "cache", "backups", "logs" })
        {
            var path = Path.Combine(state.DataRoot, folder);
            Directory.CreateDirectory(path);
            DirectoryGrant(path, FileSystemRights.Modify, true);
        }
        if (web)
        {
            DirectoryGrant(Path.Combine(state.DataRoot, "certificates"), FileSystemRights.ReadAndExecute, false);
            foreach (var file in new[] { "server.crt", "server.key" })
            {
                var info = new FileInfo(Path.Combine(state.DataRoot, "certificates", file));
                var acl = info.GetAccessControl();
                acl.SetAccessRule(new FileSystemAccessRule(sid, FileSystemRights.Read, AccessControlType.Allow));
                info.SetAccessControl(acl);
            }
        }
    }

    internal static void ConfigureFirewall(DeploymentState state, bool remove)
    {
        var policyType = Type.GetTypeFromProgID("HNetCfg.FwPolicy2") ?? throw new IOException("Windows Firewall tidak tersedia.");
        dynamic policy = Activator.CreateInstance(policyType)!;
        var name = "POS-HTTPS-" + state.InstallationId;
        dynamic? existing = null;
        foreach (dynamic candidate in policy.Rules) if ((string)candidate.Name == name) { existing = candidate; break; }
        if (existing is not null)
        {
            if ((string)existing.Description != state.Ownership ||
                !((string)existing.ApplicationName).Equals(state.WebPath, StringComparison.OrdinalIgnoreCase))
                throw new InvalidDataException("Ownership firewall tidak cocok.");
            policy.Rules.Remove(name);
        }
        if (remove || !state.Lan) return;
        var type = Type.GetTypeFromProgID("HNetCfg.FWRule") ?? throw new IOException("Windows Firewall tidak tersedia.");
        dynamic rule = Activator.CreateInstance(type)!;
        rule.Name = name;
        rule.Description = state.Ownership;
        rule.ApplicationName = state.WebPath;
        rule.Protocol = 6;
        rule.LocalPorts = state.HttpsPort.ToString(System.Globalization.CultureInfo.InvariantCulture);
        rule.RemoteAddresses = "LocalSubnet";
        rule.Profiles = 2;
        rule.Direction = 1;
        rule.Action = 1;
        rule.Enabled = true;
        policy.Rules.Add(rule);
    }
}
