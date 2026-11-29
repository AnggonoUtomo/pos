using System.Net.NetworkInformation;
using System.Security.Principal;
using Microsoft.Win32;
using System.Text.Json;

namespace Pos.Setup;

internal sealed class SetupWizard : Form
{
    private readonly string? bundleRoot;
    private readonly string release = "initial";
    private readonly DeploymentState? existing;
    internal bool Completed { get; private set; }

    public SetupWizard(string? installedRoot = null)
    {
        bundleRoot = installedRoot;
        if (bundleRoot is not null)
        {
            if (!Path.IsPathFullyQualified(bundleRoot)) throw new InvalidDataException("Root instalasi tidak valid.");
            PayloadVerifier.AssertNoReparsePoints(bundleRoot);
            using var bundle = JsonDocument.Parse(File.ReadAllText(Path.Combine(bundleRoot, "bundle.json")));
            release = bundle.RootElement.GetProperty("release").GetString() ?? throw new InvalidDataException("Rilis kosong.");
            existing = RuntimeDeployment.Existing(bundleRoot);
        }
        Text = "POS - Setup internal (belum installer produksi lengkap)";
        if (bundleRoot is not null) Text = existing is null ? "POS - Instalasi toko baru" : "POS - Repair / update instalasi";
        ClientSize = new Size(920, 680);
        MinimumSize = new Size(760, 560);
        StartPosition = FormStartPosition.CenterScreen;
        Font = new Font("Segoe UI", 10);
        var layout = new TableLayoutPanel { Dock = DockStyle.Fill, Padding = new Padding(24), RowCount = 4, ColumnCount = 1 };
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        layout.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        layout.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        layout.Controls.Add(new Label { AutoSize = true, Text = "Pemeriksaan kesiapan PC", Font = new Font(Font, FontStyle.Bold), Margin = new Padding(0, 0, 0, 14) });
        layout.Controls.Add(new Label { AutoSize = true, MaximumSize = new Size(680, 0), Text =
            "Alat internal ini hanya memeriksa port, folder dan nama service. Tidak memasang POS, mengubah data atau membuka jaringan.\n" +
            "MySQL dan alat backup dipasang manual oleh admin. Gunakan tab Database dan pemilik untuk pemeriksaan koneksi/setup baru.\n" +
            "Opsi server otomatis, LAN dan Scheduler belum diterapkan pada tahap ini.", Margin = new Padding(0, 0, 0, 16) });
        var output = new TextBox { ReadOnly = true, Multiline = true, ScrollBars = ScrollBars.Vertical, Dock = DockStyle.Fill,
            Text = "Klik Periksa untuk pemeriksaan read-only. Instalasi penuh nantinya memerlukan UAC administrator dan persetujuan lisensi." };
        layout.Controls.Add(output);
        var actions = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill, FlowDirection = FlowDirection.RightToLeft, Padding = new Padding(0, 14, 0, 0) };
        var close = new Button { Text = "Tutup", AutoSize = true };
        close.Click += (_, _) => Close();
        var check = new Button { Text = "Periksa", AutoSize = true };
        check.Click += (_, _) =>
        {
            try
            {
                var issues = CheckDefaults();
                output.Text = issues.Count == 0 ? "Pemeriksaan awal lulus. Koneksi MySQL belum diuji; ini bukan bukti instalasi atau izin distribusi." : string.Join(Environment.NewLine + Environment.NewLine, issues);
            }
            catch (Exception error) when (error is IOException or UnauthorizedAccessException or System.Security.SecurityException or NetworkInformationException)
            {
                output.Text = "Pemeriksaan belum lengkap: " + error.Message;
            }
        };
        actions.Controls.Add(close);
        actions.Controls.Add(check);
        layout.Controls.Add(actions);
        var tabs = new TabControl { Dock = DockStyle.Fill };
        var preflight = new TabPage("Pemeriksaan PC");
        preflight.Controls.Add(layout);
        if (bundleRoot is null) tabs.TabPages.Add(preflight);
        tabs.TabPages.Add(DatabasePage());
        Controls.Add(tabs);
        CancelButton = close;
    }

    private TabPage DatabasePage()
    {
        var page = new TabPage("Database dan pemilik");
        var frame = new TableLayoutPanel { Dock = DockStyle.Fill, RowCount = 3, ColumnCount = 1, Padding = new Padding(18) };
        frame.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        frame.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        frame.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        var scroll = new Panel { Dock = DockStyle.Fill, AutoScroll = true };
        var fields = new TableLayoutPanel { Dock = DockStyle.Top, AutoSize = true, ColumnCount = 2, Padding = new Padding(0, 0, 16, 0) };
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 230));
        fields.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
        var controls = new Dictionary<string, TextBox>();
        void Field(string name, string label, string value = "", bool secret = false, string? browse = null)
        {
            var row = fields.RowCount++;
            fields.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            fields.Controls.Add(new Label { Text = label, AutoSize = true, Anchor = AnchorStyles.Left, Margin = new Padding(0, 8, 10, 8) }, 0, row);
            var input = new TextBox { Text = value, UseSystemPasswordChar = secret, Dock = DockStyle.Fill, MaxLength = secret ? 256 : 1024 };
            controls.Add(name, input);
            if (bundleRoot is not null && new[] { "app", "manifest", "php", "release" }.Contains(name))
            {
                fields.Controls.Remove(fields.GetControlFromPosition(0, row));
                fields.RowCount--;
                fields.RowStyles.RemoveAt(fields.RowStyles.Count - 1);
                page.Controls.Add(input);
                input.Visible = false;
                return;
            }
            if (browse is null) fields.Controls.Add(input, 1, row);
            else
            {
                var group = new TableLayoutPanel { ColumnCount = 2, Dock = DockStyle.Fill, AutoSize = true, Margin = Padding.Empty };
                group.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
                group.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 42));
                var pick = new Button { Text = "...", Dock = DockStyle.Fill, AccessibleName = "Pilih " + label };
                pick.Click += (_, _) =>
                {
                    if (browse == "folder")
                    {
                        using var dialog = new FolderBrowserDialog { Description = label, UseDescriptionForTitle = true };
                        if (dialog.ShowDialog(this) == DialogResult.OK) input.Text = dialog.SelectedPath;
                    }
                    else
                    {
                        using var dialog = new OpenFileDialog { Title = label, Filter = browse == "json" ? "Manifest JSON|*.json" : "Executable|*.exe", CheckFileExists = true };
                        if (dialog.ShowDialog(this) == DialogResult.OK) input.Text = dialog.FileName;
                    }
                };
                group.Controls.Add(input, 0, 0);
                group.Controls.Add(pick, 1, 0);
                fields.Controls.Add(group, 1, row);
            }
        }
        Field("app", "Folder payload terverifikasi", browse: "folder");
        Field("manifest", "Manifest payload", browse: "json");
        Field("php", "PHP runtime x64", browse: "exe");
        Field("data", "Folder data baru (belum ada)", Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "POS"));
        Field("release", "Identifier rilis", "initial");
        Field("origin", "Origin HTTPS toko", "https://pos-shop.test:8443");
        Field("database", "Database MySQL kosong");
        Field("port", "Port MySQL lokal", "3306");
        Field("mysql", "mysql.exe manual", browse: "exe");
        Field("dump", "mysqldump.exe manual", browse: "exe");
        Field("maintenance", "Akun migration khusus");
        Field("maintenancePassword", "Password migration", secret: true);
        Field("web", "Akun web (DML saja)");
        Field("webPassword", "Password web", secret: true);
        Field("name", "Nama pemilik");
        Field("email", "Email pemilik");
        Field("password", "Password pemilik (12-72 byte)", secret: true);
        Field("confirmation", "Konfirmasi password", secret: true);
        var automatic = new CheckBox { Text = "Server otomatis saat Windows menyala", Checked = true, AutoSize = true };
        var scheduler = new CheckBox { Text = "Aktifkan pemicu Laravel Scheduler", AutoSize = true };
        var lan = new CheckBox { Text = "Akses LAN (firewall Private / LocalSubnet)", AutoSize = true };
        var trust = new CheckBox { Text = "Percayai CA lokal POS di PC server ini", Checked = true, AutoSize = true };
        if (bundleRoot is not null)
        {
            controls["app"].Text = Path.Combine(bundleRoot, "releases", release);
            controls["manifest"].Text = Path.Combine(bundleRoot, "manifests", release + ".json");
            controls["php"].Text = Path.Combine(bundleRoot, "runtime", release, "php", "php.exe");
            controls["release"].Text = release;
            controls["origin"].Text = existing?.Origin ?? "https://localhost:8443";
            if (existing is not null)
            {
                controls["data"].Text = existing.DataRoot;
                controls["data"].ReadOnly = true;
                controls["origin"].ReadOnly = true;
                automatic.Checked = existing.Automatic;
                scheduler.Checked = existing.Scheduler;
                lan.Checked = existing.Lan;
                foreach (var key in new[] { "database", "port", "mysql", "dump", "maintenance", "maintenancePassword", "web", "webPassword", "name", "email", "password", "confirmation" })
                    controls[key].Enabled = false;
            }
            var options = new FlowLayoutPanel { AutoSize = true, FlowDirection = FlowDirection.TopDown, WrapContents = false, Dock = DockStyle.Fill };
            options.Controls.AddRange([automatic, scheduler, lan, trust]);
            var row = fields.RowCount++;
            fields.RowStyles.Add(new RowStyle(SizeType.AutoSize));
            fields.Controls.Add(options, 0, row);
            fields.SetColumnSpan(options, 2);
        }
        scroll.Controls.Add(fields);
        frame.Controls.Add(scroll);
        var status = new Label { AutoSize = true, MaximumSize = new Size(820, 0), Dock = DockStyle.Fill, Padding = new Padding(0, 12, 0, 12), Text =
            "MySQL 8.4 dan dua akun harus sudah disiapkan admin. Periksa tidak mengubah data. Inisialisasi hanya database baru; server/LAN/service belum dipasang oleh alat ini." };
        if (bundleRoot is not null) status.Text = existing is null
            ? "MySQL 8.4 dipasang manual. Siapkan database kosong dan dua akun khusus. Pilih opsi server, Scheduler dan akses LAN sebelum memasang POS."
            : "Repair mempertahankan akun, database, APP_KEY dan media. Tidak menjalankan seed ulang atau mengubah schema.";
        frame.Controls.Add(status);
        var actions = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill, FlowDirection = FlowDirection.RightToLeft };
        var initialize = new Button { Text = "Inisialisasi database baru", AutoSize = true };
        if (bundleRoot is not null) initialize.Text = existing is null ? "Pasang dan mulai POS" : "Repair / update POS";
        var check = new Button { Text = "Periksa database", AutoSize = true };
        var busy = false;
        var completed = false;
        FormClosing += (_, args) => { if (busy) args.Cancel = true; };
        async Task Run(bool mutate)
        {
            if (busy || completed) return;
            try
            {
                string Value(string key) => controls[key].Text;
                if (!int.TryParse(Value("port"), out var port)) throw new InvalidDataException("Port harus berupa angka.");
                var request = new SetupRequest { ApplicationPath = Value("app"), ManifestPath = Value("manifest"), PhpPath = Value("php"),
                    DataPath = Value("data"), Release = Value("release"), Origin = Value("origin"), Database = Value("database"), Port = port,
                    MysqlPath = Value("mysql"), MysqldumpPath = Value("dump"), MaintenanceUser = Value("maintenance"), MaintenancePassword = Value("maintenancePassword"),
                    WebUser = Value("web"), WebPassword = Value("webPassword"), OwnerName = Value("name"), OwnerEmail = Value("email"),
                    OwnerPassword = Value("password"), OwnerConfirmation = Value("confirmation") };
                if (existing is null) InstallationCoordinator.Validate(request);
                if (mutate && MessageBox.Show(this, bundleRoot is null ? "Siapkan database kosong dan pemilik pertama? Hasil parsial tidak dihapus otomatis bila proses gagal. Tidak memasang service/server." :
                    "Lanjutkan setup POS beserta opsi server, Scheduler, trust CA dan LAN yang dipilih? Data/key existing tidak direset. MySQL tidak dipasang atau diubah servicenya.",
                    "Konfirmasi setup baru", MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
                busy = true;
                scroll.Enabled = actions.Enabled = false;
                var options = new RuntimeOptions(automatic.Checked, scheduler.Checked, lan.Checked, trust.Checked);
                status.Text = "Sedang memeriksa" + (mutate ? " dan menyiapkan database baru" : " database tanpa perubahan") + ". Tunggu sampai proses selesai; tidak ada jendela terminal berkala.";
                await Task.Run(async () =>
                {
                    if (bundleRoot is not null && mutate) await RuntimeDeployment.InstallAsync(request, bundleRoot, options);
                    else if (existing is not null) PayloadVerifier.Verify(request.ApplicationPath, request.ManifestPath);
                    else if (mutate) await InstallationCoordinator.InitializeAsync(request);
                    else await InstallationCoordinator.CheckAsync(request);
                });
                completed = mutate;
                Completed = mutate;
                status.Text = mutate ? "Database dan pemilik berhasil disiapkan. Ini belum memasang server/HTTPS/LAN; simpan folder data untuk tahap runtime berikutnya." :
                    "Pemeriksaan database lulus. Belum ada schema, akun atau file konfigurasi dibuat.";
                if (bundleRoot is not null && mutate) status.Text = "POS siap dibuka di " + request.Origin + ". Gunakan shortcut POS. Tutup jendela kasir tidak menghentikan server.";
                else if (existing is not null) status.Text = "Hash payload terverifikasi. Akun/key/database existing tidak diubah; ini bukan pengujian koneksi database.";
                if (mutate) foreach (var key in new[] { "maintenancePassword", "webPassword", "password", "confirmation" }) controls[key].Clear();
            }
            catch (InvalidDataException error) { status.Text = error.Message; }
            catch (Exception) { status.Text = "Setup belum selesai. Periksa path, izin file dan prasyarat; jangan hapus data parsial. Detail sensitif tidak ditampilkan."; }
            finally { busy = false; scroll.Enabled = !completed; actions.Enabled = true; check.Enabled = initialize.Enabled = !completed; }
        }
        check.Click += async (_, _) => await Run(false);
        initialize.Click += async (_, _) => await Run(true);
        actions.Controls.Add(initialize);
        actions.Controls.Add(check);
        if (bundleRoot is not null)
        {
            var done = new Button { Text = "Tutup", AutoSize = true };
            done.Click += (_, _) => Close();
            actions.Controls.Add(done);
        }
        frame.Controls.Add(actions);
        page.Controls.Add(frame);
        return page;
    }

    internal static List<string> CheckDefaults()
    {
        using var identity = WindowsIdentity.GetCurrent();
        using var servicesKey = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services");
        var ports = IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners().Select(endpoint => endpoint.Port).ToArray();
        return RuntimeConfiguration.Check(new PreflightInput(
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "POS"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "POS"),
            8443, 3306,
            System.Runtime.InteropServices.RuntimeInformation.OSArchitecture == System.Runtime.InteropServices.Architecture.X64 && Environment.OSVersion.Version.Build >= 22000,
            new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator),
            servicesKey?.GetSubKeyNames() ?? throw new IOException("Daftar service tidak dapat dibaca; preflight tidak diluluskan."),
            ports, 0));
    }
}
