using System.Net;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;

namespace Pos.Setup;

internal static class CertificateManager
{
    internal static void Ensure(DeploymentState state, bool trust)
    {
        var directory = Path.Combine(state.DataRoot, "certificates");
        Directory.CreateDirectory(directory);
        var leafFile = Path.Combine(directory, "server.crt");
        if (File.Exists(state.CaPath))
        {
            using var existing = X509Certificate2.CreateFromPemFile(leafFile, Path.Combine(directory, "server.key"));
            if (existing.NotAfter.ToUniversalTime() <= DateTime.UtcNow.AddDays(7))
                throw new InvalidDataException("Sertifikat hampir kedaluwarsa. Perpanjang secara terencana; tidak mengganti CA diam-diam.");
            if (trust) Trust(state.CaPath);
            return;
        }
        if (Directory.EnumerateFileSystemEntries(directory).Any()) throw new InvalidDataException("Direktori sertifikat parsial; tinjau admin.");
        using var caKey = RSA.Create(3072);
        var caRequest = new CertificateRequest("CN=POS Local CA " + state.InstallationId, caKey, HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
        caRequest.CertificateExtensions.Add(new X509BasicConstraintsExtension(true, false, 0, true));
        caRequest.CertificateExtensions.Add(new X509KeyUsageExtension(X509KeyUsageFlags.KeyCertSign | X509KeyUsageFlags.CrlSign, true));
        caRequest.CertificateExtensions.Add(new X509SubjectKeyIdentifierExtension(caRequest.PublicKey, false));
        using var ca = caRequest.CreateSelfSigned(DateTimeOffset.UtcNow.AddMinutes(-5), DateTimeOffset.UtcNow.AddYears(5));
        using var leafKey = RSA.Create(3072);
        var request = new CertificateRequest("CN=POS Server", leafKey, HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
        request.CertificateExtensions.Add(new X509BasicConstraintsExtension(false, false, 0, true));
        request.CertificateExtensions.Add(new X509KeyUsageExtension(X509KeyUsageFlags.DigitalSignature | X509KeyUsageFlags.KeyEncipherment, true));
        var uses = new OidCollection { new Oid("1.3.6.1.5.5.7.3.1") };
        request.CertificateExtensions.Add(new X509EnhancedKeyUsageExtension(uses, false));
        var names = new SubjectAlternativeNameBuilder();
        var host = new Uri(state.Origin).Host;
        if (IPAddress.TryParse(host, out var ip)) names.AddIpAddress(ip); else names.AddDnsName(host);
        request.CertificateExtensions.Add(names.Build());
        using var leaf = request.Create(ca, DateTimeOffset.UtcNow.AddMinutes(-5), DateTimeOffset.UtcNow.AddYears(1), RandomNumberGenerator.GetBytes(16));
        File.WriteAllBytes(state.CaPath, ca.Export(X509ContentType.Cert));
        File.WriteAllText(Path.Combine(directory, "ca.key"), caKey.ExportPkcs8PrivateKeyPem());
        File.WriteAllText(leafFile, leaf.ExportCertificatePem());
        File.WriteAllText(Path.Combine(directory, "server.key"), leafKey.ExportPkcs8PrivateKeyPem());
        if (trust) Trust(state.CaPath);
    }

    private static void Trust(string caPath)
    {
        using var cert = X509CertificateLoader.LoadCertificateFromFile(caPath);
        using var store = new X509Store(StoreName.Root, StoreLocation.LocalMachine);
        store.Open(OpenFlags.ReadWrite);
        if (store.Certificates.Find(X509FindType.FindByThumbprint, cert.Thumbprint, false).Count == 0) store.Add(cert);
    }

    internal static void RemoveTrust(DeploymentState state)
    {
        using var cert = X509CertificateLoader.LoadCertificateFromFile(state.CaPath);
        if (!cert.Subject.Contains(state.InstallationId, StringComparison.Ordinal)) throw new InvalidDataException("Ownership CA tidak cocok.");
        using var store = new X509Store(StoreName.Root, StoreLocation.LocalMachine);
        store.Open(OpenFlags.ReadWrite);
        store.Remove(cert);
    }
}
