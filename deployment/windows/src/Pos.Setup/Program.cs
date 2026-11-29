using System.Text.Json;

namespace Pos.Setup;

internal static class Program
{
    [STAThread]
    public static int Main(string[] args)
    {
        try
        {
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
    }
}
