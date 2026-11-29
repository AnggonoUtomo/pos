using System.Text.Json;

namespace Pos.Desktop;

internal static class Program
{
    [STAThread]
    public static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        try
        {
            if (args.Length != 0) throw new InvalidDataException("Desktop tidak menerima URL/argumen dari luar.");
            var path = Path.Combine(AppContext.BaseDirectory, "desktop.json");
            var metadata = JsonSerializer.Deserialize<Dictionary<string, string>>(File.ReadAllText(path))
                ?? throw new InvalidDataException("Metadata desktop belum ada.");
            var origin = metadata["origin"];
            if (!Pos.Setup.DesktopPolicy.Allows(origin, origin) || new Uri(origin).AbsolutePath != "/")
                throw new InvalidDataException("Origin desktop tidak valid.");
            Application.Run(new MainForm(origin));
            return 0;
        }
        catch (Exception)
        {
            MessageBox.Show("POS belum dapat dibuka. Periksa server, konfigurasi desktop, trust HTTPS dan WebView2 Runtime melalui pengelola instalasi.", "POS", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return 1;
        }
    }
}
