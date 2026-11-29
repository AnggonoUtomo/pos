using System.ServiceProcess;
using Pos.Setup;

namespace Pos.Scheduler;

internal static class Program
{
    public static int Main(string[] args)
    {
        try
        {
            if (args.Length != 2 || args[0] is not ("--web" or "--scheduler")) return 1;
            var state = DeploymentState.Load(args[1]);
            if (!Path.GetFullPath(Environment.ProcessPath!).Equals(Path.GetFullPath(state.HostPath), StringComparison.OrdinalIgnoreCase)) return 1;
            if (Environment.UserInteractive) return 2;
            ServiceBase.Run(new SchedulerService(state, args[0] == "--web"));
            return 0;
        }
        catch (Exception) { return 1; }
    }
}
