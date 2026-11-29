using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Pos.Desktop;

internal sealed class MainForm : Form
{
    private readonly string origin;
    private readonly WebView2 web = new() { Dock = DockStyle.Fill };
    private readonly Label status = new() { Text = "Menghubungkan ke server POS...", AutoSize = true, Padding = new Padding(8) };
    private CoreWebView2Environment? environment;

    public MainForm(string canonicalOrigin)
    {
        origin = canonicalOrigin;
        Text = "POS";
        Width = 1280;
        Height = 850;
        MinimumSize = new Size(800, 600);
        WindowState = FormWindowState.Maximized;
        var root = new TableLayoutPanel { Dock = DockStyle.Fill, RowCount = 2, ColumnCount = 1 };
        root.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        root.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        var bar = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill };
        var reload = new Button { Text = "Hubungkan ulang", AutoSize = true };
        reload.Click += (_, _) => web.CoreWebView2?.Navigate(origin.TrimEnd('/') + "/login");
        bar.Controls.Add(reload);
        bar.Controls.Add(status);
        root.Controls.Add(bar);
        root.Controls.Add(web);
        Controls.Add(root);
        Shown += async (_, _) =>
        {
            try
            {
                var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "POS", "WebView2");
                environment = await CoreWebView2Environment.CreateAsync(null, profile);
                await web.EnsureCoreWebView2Async(environment);
                Configure(web.CoreWebView2);
                web.CoreWebView2.NavigationCompleted += (_, args) => status.Text = args.IsSuccess ? "Server POS" : "Server/HTTPS belum siap. Periksa layanan dan sertifikat; tidak ada bypass TLS.";
                web.CoreWebView2.Navigate(origin.TrimEnd('/') + "/login");
            }
            catch (Exception) { status.Text = "WebView2 Runtime belum siap. Gunakan Repair installer; tidak ada download otomatis."; }
        };
    }

    private void Configure(CoreWebView2 core)
    {
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreHostObjectsAllowed = false;
        core.Settings.IsWebMessageEnabled = false;
        core.NavigationStarting += (_, args) => { if (!Pos.Setup.DesktopPolicy.Allows(origin, args.Uri)) args.Cancel = true; };
        core.ServerCertificateErrorDetected += (_, args) => args.Action = CoreWebView2ServerCertificateErrorAction.Cancel;
        core.PermissionRequested += (_, args) => args.State = CoreWebView2PermissionState.Deny;
        core.DownloadStarting += (_, args) =>
        {
            if (!Pos.Setup.DesktopPolicy.Allows(origin, args.DownloadOperation.Uri)) args.Cancel = true;
        };
        core.NewWindowRequested += async (_, args) =>
        {
            if (!Pos.Setup.DesktopPolicy.Allows(origin, args.Uri)) { args.Handled = true; return; }
            using var deferral = args.GetDeferral();
            try
            {
                var popup = new Form { Text = "POS - Cetak", Width = 1000, Height = 760, MinimumSize = new Size(600, 450) };
                var view = new WebView2 { Dock = DockStyle.Fill };
                popup.Controls.Add(view);
                await view.EnsureCoreWebView2Async(environment);
                Configure(view.CoreWebView2);
                args.NewWindow = view.CoreWebView2;
                args.Handled = true;
                popup.FormClosed += (_, _) => view.Dispose();
                popup.Show(this);
            }
            catch (Exception) { args.Handled = true; status.Text = "Jendela cetak belum dapat dibuka."; }
        };
    }
}
