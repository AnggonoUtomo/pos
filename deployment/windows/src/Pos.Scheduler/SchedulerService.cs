using System.Diagnostics;
using System.ServiceProcess;
using Pos.Setup;

namespace Pos.Scheduler;

internal sealed class SchedulerService : ServiceBase
{
    private readonly DeploymentState state;
    private readonly bool web;
    private readonly CancellationTokenSource shutdown = new();
    private Task? worker;

    public SchedulerService(DeploymentState installation, bool isWeb)
    {
        state = installation;
        web = isWeb;
        ServiceName = web ? "PosStandaloneWeb" : "PosStandaloneScheduler";
        AutoLog = false;
        CanShutdown = true;
    }

    protected override void OnStart(string[] args)
    {
        worker = Task.Run(async () =>
        {
            try
            {
                if (web) await RunWeb(); else await RunScheduler();
                if (!shutdown.IsCancellationRequested) throw new IOException("Runtime exited.");
            }
            catch (OperationCanceledException) when (shutdown.IsCancellationRequested) { }
            catch (Exception)
            {
                try { File.AppendAllText(Path.Combine(state.DataRoot, "storage", "logs", ServiceName + ".log"), DateTimeOffset.UtcNow.ToString("O") + " runtime stopped; inspect configuration/prerequisites.\n"); } catch (Exception) { }
                ExitCode = 1;
                ThreadPool.QueueUserWorkItem(_ => Stop());
            }
        });
    }

    private async Task RunWeb()
    {
        var start = state.PhpProcess();
        start.FileName = state.WebPath;
        start.ArgumentList.Clear();
        foreach (var argument in new[] { "-d", Path.Combine(state.RuntimePath, "apache"), "-f", state.HttpdConfig }) start.ArgumentList.Add(argument);
        start.Environment["PATH"] = Path.GetDirectoryName(state.PhpPath) + ";" + Path.GetDirectoryName(state.WebPath) + ";" + Environment.GetFolderPath(Environment.SpecialFolder.System);
        await RunProcess(start, shutdown.Token);
    }

    private async Task RunScheduler()
    {
        using var single = new FileStream(Path.Combine(state.DataRoot, "storage", "framework", "pos-scheduler.lock"),
            FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None);
        {
            while (!shutdown.IsCancellationRequested)
            {
                using var timeout = CancellationTokenSource.CreateLinkedTokenSource(shutdown.Token);
                timeout.CancelAfter(TimeSpan.FromMinutes(15));
                try { await RunProcess(state.PhpProcess("artisan", "schedule:run", "--no-interaction"), timeout.Token); }
                catch (OperationCanceledException) when (!shutdown.IsCancellationRequested)
                {
                    File.AppendAllText(Path.Combine(state.DataRoot, "storage", "logs", "scheduler.log"), DateTimeOffset.UtcNow.ToString("O") + " scheduler tick timed out.\n");
                }
                var now = DateTimeOffset.UtcNow;
                await Task.Delay(TimeSpan.FromSeconds(60 - now.Second), shutdown.Token);
            }
        }
    }

    private static async Task RunProcess(ProcessStartInfo start, CancellationToken cancellation)
    {
        using var process = new Process { StartInfo = start };
        if (!process.Start()) throw new IOException("Runtime could not start.");
        try
        {
            // Drain but never persist application output: database failures can contain sensitive details.
            var output = process.StandardOutput.BaseStream.CopyToAsync(Stream.Null, cancellation);
            var errors = process.StandardError.BaseStream.CopyToAsync(Stream.Null, cancellation);
            await process.WaitForExitAsync(cancellation);
            await Task.WhenAll(output, errors);
            if (process.ExitCode != 0) throw new IOException("Runtime returned failure.");
        }
        finally
        {
            if (!process.HasExited) { process.Kill(true); await process.WaitForExitAsync(CancellationToken.None); }
        }
    }

    protected override void OnStop()
    {
        shutdown.Cancel();
        RequestAdditionalTime(20000);
        worker?.Wait(TimeSpan.FromSeconds(15));
    }

    protected override void OnShutdown()
    {
        shutdown.Cancel();
        worker?.Wait(TimeSpan.FromSeconds(15));
    }
}
