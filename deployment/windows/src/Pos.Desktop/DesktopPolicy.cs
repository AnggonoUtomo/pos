namespace Pos.Setup;

public static class DesktopPolicy
{
    public static bool Allows(string origin, string target) =>
        Uri.TryCreate(origin, UriKind.Absolute, out var trusted) && Uri.TryCreate(target, UriKind.Absolute, out var candidate) &&
        trusted.Scheme == "https" && candidate.Scheme == "https" && candidate.UserInfo == "" &&
        trusted.Host.Equals(candidate.Host, StringComparison.OrdinalIgnoreCase) && trusted.Port == candidate.Port;
}
