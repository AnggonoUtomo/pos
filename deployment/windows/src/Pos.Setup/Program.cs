using System.Text.Json;

namespace Pos.Setup;

internal static class Program
{
    [STAThread]
    public static int Main(string[] args)
    {
        try
        {
            if (args.Length == 2 && args[0] == "--verify-runtime")
            {
                try { RuntimeDeployment.VerifyIsolatedRuntime(args[1]).GetAwaiter().GetResult(); }
                catch (Exception error)
                {
                    // Fixture-only diagnostics: no exception message, response body or credential.
                    Console.Error.WriteLine("Isolated runtime failed: " + error.GetType().Name + "\n" + error.StackTrace);
                    return 1;
                }
                Console.WriteLine("{\"status\":\"PASS\",\"kind\":\"isolated-https-runtime\",\"osServicesChanged\":false,\"databaseUsed\":false}");
                return 0;
            }
            if (args.Length >= 2 && args[0] is "--configure" or "--manage" or "--prepare-update" or "--uninstall-owned")
            {
                if (args.Length != (args[0] == "--prepare-update" ? 4 : 2)) throw new InvalidDataException("Argumen deployment tidak valid.");
                using (var current = System.Security.Principal.WindowsIdentity.GetCurrent())
                {
                    if (!new System.Security.Principal.WindowsPrincipal(current).IsInRole(System.Security.Principal.WindowsBuiltInRole.Administrator))
                    {
                        var elevate = new System.Diagnostics.ProcessStartInfo(Environment.ProcessPath!) { UseShellExecute = true, Verb = "runas" };
                        foreach (var argument in args) elevate.ArgumentList.Add(argument);
                        using var elevated = System.Diagnostics.Process.Start(elevate) ?? throw new IOException("Elevasi dibatalkan.");
                        elevated.WaitForExit();
                        return elevated.ExitCode;
                    }
                }
                RuntimeDeployment.RequireAdministrator();
                var root = Path.GetFullPath(args[1]);
                PayloadVerifier.AssertNoReparsePoints(root);
                using var operation = new FileStream(Path.Combine(root, ".pos-operation.lock"), FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None);
                if (args[0] == "--prepare-update") { RuntimeDeployment.PrepareUpdateAsync(root, args[2], int.Parse(args[3], System.Globalization.CultureInfo.InvariantCulture)).GetAwaiter().GetResult(); return 0; }
                if (args[0] == "--uninstall-owned") { RuntimeDeployment.Uninstall(root); return 0; }
                ApplicationConfiguration.Initialize();
                if (args[0] == "--manage") { Application.Run(Management(root)); return 0; }
                using var wizard = new SetupWizard(root);
                Application.Run(wizard);
                return wizard.Completed ? 0 : 2;
            }
            if (args.Length == 2 && args[0] == "--preview-setup")
            {
                ApplicationConfiguration.Initialize();
                using var form = new SetupWizard();
                form.ShowInTaskbar = false;
                form.Opacity = 0;
                var tabs = form.Controls.OfType<TabControl>().Single();
                tabs.SelectedIndex = 1;
                form.Show();
                Application.DoEvents();
                using var preview = new Bitmap(form.Width, form.Height);
                form.DrawToBitmap(preview, new Rectangle(Point.Empty, preview.Size));
                form.Hide();
                if (File.Exists(args[1])) throw new InvalidDataException("Preview harus memakai file baru.");
                preview.Save(args[1], System.Drawing.Imaging.ImageFormat.Png);
                Console.WriteLine("{\"status\":\"PASS\",\"kind\":\"static-wizard-preview\",\"initializationPerformed\":false}");
                return 0;
            }
            if (args.Length == 3 && args[0] == "--verify-payload")
            {
                Console.WriteLine(JsonSerializer.Serialize(new { status = "PASS", files = PayloadVerifier.Verify(args[1], args[2]), kind = "application-only" }));
                return 0;
            }
            if (args.Length == 1 && args[0] == "--preflight-defaults")
            {
                var issues = SetupWizard.CheckDefaults();
                Console.WriteLine(JsonSerializer.Serialize(new { status = issues.Count == 0 ? "PASS" : "BLOCKED", issues,
                    installationPerformed = false, databaseConnectionVerified = false }));
                return issues.Count == 0 ? 0 : 2;
            }
            if (args.Length > 0) throw new InvalidDataException("Argumen tidak dikenal.");
            ApplicationConfiguration.Initialize();
            Application.Run(new SetupWizard());
            return 0;
        }
        catch (Exception error) when (error is IOException or InvalidDataException or UnauthorizedAccessException or ArgumentException)
        {
            Console.Error.WriteLine("Pemeriksaan ditolak: " + error.Message);
            return 1;
        }
        catch (Exception)
        {
            Console.Error.WriteLine("Operasi POS belum selesai. Periksa ownership, prasyarat dan status maintenance. Tidak mereset data.");
            return 1;
        }
    }

    private static Form Management(string programRoot)
    {
        var state = RuntimeDeployment.Existing(programRoot) ?? throw new InvalidDataException("Instalasi belum dikonfigurasi.");
        var form = new Form { Text = "POS - Pengelola Server", ClientSize = new Size(700, 300), MinimumSize = new Size(620, 280), Font = new Font("Segoe UI", 10) };
        var root = new FlowLayoutPanel { Dock = DockStyle.Fill, Padding = new Padding(24), FlowDirection = FlowDirection.TopDown, WrapContents = false };
        var status = new Label { AutoSize = true, MaximumSize = new Size(630, 0), Text = "Alamat toko: " + state.Origin + "\nData dan MySQL tetap disimpan saat jendela kasir ditutup." };
        root.Controls.Add(status);
        var start = new Button { Text = "Mulai server", AutoSize = true };
        var stop = new Button { Text = "Hentikan server", AutoSize = true };
        var backup = new Button { Text = "Backup sekarang", AutoSize = true };
        root.Controls.Add(start); root.Controls.Add(stop); root.Controls.Add(backup);
        start.Click += (_, _) =>
        {
            try { ServiceManager.Start(state, true); if (state.Scheduler) ServiceManager.Start(state, false); status.Text = "Server berjalan: " + state.Origin; }
            catch (Exception) { status.Text = "Server belum dapat dimulai. Periksa service/ownership; database tidak diubah."; }
        };
        stop.Click += (_, _) =>
        {
            if (MessageBox.Show(form, "Hentikan server untuk seluruh kasir/perangkat LAN?", "Konfirmasi", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) return;
            try { if (state.Scheduler) ServiceManager.Stop(state, false); ServiceManager.Stop(state, true); status.Text = "Server dihentikan. Data tetap disimpan."; }
            catch (Exception) { status.Text = "Server belum dapat dihentikan. Periksa ownership layanan."; }
        };
        backup.Click += async (_, _) =>
        {
            root.Enabled = false;
            try { await RuntimeDeployment.Php(state, "artisan", "pos:backup", "--no-interaction"); status.Text = "Backup berhasil disimpan pada folder backups privat instalasi."; }
            catch (Exception) { status.Text = "Backup belum berhasil. Periksa alat/koneksi MySQL; tidak menampilkan credential."; }
            finally { root.Enabled = true; }
        };
        form.Controls.Add(root);
        return form;
    }
}
