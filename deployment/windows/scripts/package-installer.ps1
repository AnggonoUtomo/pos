#requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$SourceCommit,
    [Parameter(Mandatory)][string]$VerifiedApplicationBuild
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
$deployment = Join-Path $repo 'deployment/windows'
$private = Join-Path $repo 'storage/app/private/windows-installer'
$lock = Get-Content (Join-Path $deployment 'components.lock.json') -Raw | ConvertFrom-Json
$dotnetRoot = Join-Path $private ('tools/dotnet-' + $lock.buildTools.dotnet.version)
$dotnet = Join-Path $dotnetRoot 'dotnet.exe'
$compiler = Join-Path $private 'tools/inno-6.7.4/ISCC.exe'
$previous = (Resolve-Path -LiteralPath $VerifiedApplicationBuild).Path
$previousReport = Get-Content (Join-Path $previous 'build-report.json') -Raw | ConvertFrom-Json
if ($previousReport.applicationPayload -ne 'PASS') { throw 'Build aplikasi reuse belum lulus.' }
$previousApp = Join-Path $previous $previousReport.applicationDirectory
$previousManifest = Join-Path $previous $previousReport.applicationManifest
$policy = Get-Content (Join-Path $deployment 'app-files.json') -Raw | ConvertFrom-Json
# Inno 6 still uses MAX_PATH for input files; the application has deep module paths.
$job = Join-Path $private ('builds/i-' + [Guid]::NewGuid().ToString('N').Substring(0,12))

function Invoke-Checked([string]$Executable, [string[]]$Arguments) {
    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) { throw ('Command gagal: ' + [IO.Path]::GetFileName($Executable)) }
}
function Assert-Plain([string]$Path) {
    for ($p = [IO.Path]::GetFullPath($Path); $p; $p = [IO.Path]::GetDirectoryName($p)) {
        if ((Test-Path -LiteralPath $p) -and ((Get-Item -LiteralPath $p -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Path reparse ditolak.' }
    }
}
function Expand-Plain([string]$Archive, [string]$Destination) {
    Assert-Plain $Destination
    if (Test-Path -LiteralPath $Destination) { throw 'Tujuan ekstraksi harus baru.' }
    $zip = [IO.Compression.ZipFile]::OpenRead($Archive)
    try {
        $names = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
        foreach ($entry in $zip.Entries) {
            $name = $entry.FullName.TrimEnd('/')
            if (-not $name -or $name.Contains('\') -or $name.Contains(':') -or $name.StartsWith('/') -or
                $name -match '[\x00-\x1f<>"|?*]' -or (($entry.ExternalAttributes -shr 16) -band 61440) -eq 40960 -or
                @($name.Split('/') | Where-Object { $_ -in @('', '.', '..') -or $_ -match '[. ]$' -or $_ -match '^(CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])($|\.)' }).Count -gt 0 -or -not $names.Add($name)) { throw 'Archive tidak aman.' }
        }
    } finally { $zip.Dispose() }
    [IO.Compression.ZipFile]::ExtractToDirectory($Archive, $Destination)
}
function Run-Native([string]$Executable, [string[]]$Arguments, [string]$Name) {
    $stdout = Join-Path $job ($Name + '.json')
    $stderr = Join-Path $job ($Name + '.err')
    $p = Start-Process -FilePath $Executable -ArgumentList $Arguments -WindowStyle Hidden -Wait -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    if ($p.ExitCode -ne 0) { throw ('Native verification gagal: ' + $Name) }
}

Assert-Plain $private
Assert-Plain $previous
foreach ($pin in $lock.vendorPins) {
    $path = Join-Path $private ('downloads/' + $pin.file)
    Assert-Plain $path
    if ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pin.sha256) { throw ('Hash vendor salah: ' + $pin.id) }
    if ($pin.publisher) {
        $sig = Get-AuthenticodeSignature -LiteralPath $path
        if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch [regex]::Escape($pin.publisher)) { throw ('Signature vendor salah: ' + $pin.id) }
    }
}
if (-not (Test-Path $compiler)) { throw 'Compiler portable resmi belum tersedia; jangan install compiler global.' }
$signature = Get-AuthenticodeSignature $compiler
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Pyrsys') { throw 'Signature compiler tidak valid.' }
$git = & git -C $repo rev-parse --verify ($SourceCommit + '^{commit}')
if ($LASTEXITCODE -ne 0 -or $git -ne $SourceCommit) { throw 'Source commit tidak valid.' }
$changed = & git -C $repo diff --name-only $previousReport.sourceCommit $SourceCommit -- resources public package.json package-lock.json vite.config.js composer.json composer.lock
if ($LASTEXITCODE -ne 0 -or $changed) { throw 'Frontend/dependency berbeda. Jalankan build aplikasi baru, jangan reuse hasil lama.' }
$null = New-Item -ItemType Directory -Path $job
$saved = @{}
foreach ($name in @('DOTNET_ROOT','DOTNET_CLI_HOME','DOTNET_GENERATE_ASPNET_CERTIFICATE','NUGET_PACKAGES')) { $saved[$name] = [Environment]::GetEnvironmentVariable($name,'Process') }
try {
    $env:DOTNET_ROOT = $dotnetRoot
    $env:DOTNET_CLI_HOME = Join-Path $private 'cache/dotnet-home'
    $env:DOTNET_GENERATE_ASPNET_CERTIFICATE = 'false'
    $env:NUGET_PACKAGES = Join-Path $private 'cache/nuget'
    Push-Location $deployment
    try {
        Push-Location $repo
        try { Invoke-Checked $dotnet @('run','--project','deployment/windows/tests/Pos.Deployment.Tests/Pos.Deployment.Tests.csproj','-c','Release','--no-restore','--disable-build-servers') }
        finally { Pop-Location }
        $package = Join-Path $job 'package'
        $application = Join-Path $package 'application'
        $release = $SourceCommit.Substring(0,12)
        $releaseRoot = Join-Path $application ('releases/' + $release)
        $runtime = Join-Path $application ('runtime/' + $release)
        foreach ($part in @(@{name='Pos.Setup';out='tools'},@{name='Pos.Desktop';out='desktop'},@{name='Pos.Scheduler';out=('runtime/' + $release + '/host')})) {
            Invoke-Checked $dotnet @('restore',('src/' + $part.name + '/' + $part.name + '.csproj'),'--locked-mode')
            Invoke-Checked $dotnet @('publish',('src/' + $part.name + '/' + $part.name + '.csproj'),'--no-restore','-c','Release','-o',(Join-Path $application $part.out),'--disable-build-servers')
        }
        $setup = Join-Path $application 'tools/Pos.Setup.exe'
        Run-Native $setup @('--verify-payload',('"' + $previousApp + '"'),('"' + $previousManifest + '"')) 'reused-application-verification'
        $archive = Join-Path $job 'committed-source.zip'
        $entries = & git -C $repo ls-tree -r $SourceCommit -- @($policy.buildDirectories) @($policy.buildFiles)
        if ($LASTEXITCODE -ne 0 -or @($entries | Where-Object { $_ -match '^(120000|160000) ' }).Count -gt 0) { throw 'Symlink/submodule source tidak diizinkan.' }
        Invoke-Checked 'git' (@('-C',$repo,'archive','--format=zip',('--output=' + $archive),$SourceCommit,'--') + @($policy.buildDirectories) + @($policy.buildFiles))
        $source = Join-Path $job 'source'
        Expand-Plain $archive $source
        $null = New-Item -ItemType Directory -Path $releaseRoot
        foreach ($directory in $policy.payloadDirectories) {
            $origin = if ($directory -eq 'vendor') { Join-Path $previousApp 'vendor' } else { Join-Path $source $directory }
            Copy-Item -LiteralPath $origin -Destination (Join-Path $releaseRoot $directory) -Recurse
        }
        Copy-Item -LiteralPath (Join-Path $previousApp 'public/build') -Destination (Join-Path $releaseRoot 'public/build') -Recurse
        foreach ($file in $policy.payloadFiles) {
            $target = Join-Path $releaseRoot $file
            $null = New-Item -ItemType Directory -Path (Split-Path $target) -Force
            Copy-Item -LiteralPath (Join-Path $source $file) -Destination $target
        }
        $files = @(Get-ChildItem -LiteralPath $releaseRoot -File -Recurse -Force | Sort-Object FullName | ForEach-Object {
            if ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Symlink payload ditolak.' }
            @{path=$_.FullName.Substring($releaseRoot.Length+1).Replace('\','/'); length=$_.Length; sha256=(Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
        })
        $manifestRoot = Join-Path $application 'manifests'
        $null = New-Item -ItemType Directory -Path $manifestRoot
        $manifest = Join-Path $manifestRoot ($release + '.json')
        @{schemaVersion=1;kind='application-only';sourceCommit=$SourceCommit;files=$files} | ConvertTo-Json -Depth 6 | Set-Content $manifest -Encoding utf8
        Run-Native $setup @('--verify-payload',('"' + $releaseRoot + '"'),('"' + $manifest + '"')) 'application-verification'
        $null = New-Item -ItemType Directory -Path $runtime -Force
        Expand-Plain (Join-Path $private 'downloads/php-8.4.28-Win32-vs17-x64.zip') (Join-Path $runtime 'php')
        $apache = Join-Path $job 'apache-source'
        Expand-Plain (Join-Path $private 'downloads/httpd-2.4.71-261112-Win64-VS18.zip') $apache
        Copy-Item -LiteralPath (Join-Path $apache 'Apache24') -Destination (Join-Path $runtime 'apache') -Recurse
        Copy-Item -LiteralPath (Join-Path $deployment 'config') -Destination (Join-Path $application 'templates') -Recurse
        Copy-Item -LiteralPath (Join-Path $repo 'docs/user-guide/INSTALLER-WINDOWS.md') -Destination (Join-Path $application 'INSTALLER-WINDOWS.md')
        Copy-Item -LiteralPath (Join-Path $deployment 'THIRD-PARTY-NOTICES.md') -Destination $package
        Copy-Item -LiteralPath (Join-Path $deployment 'THIRD-PARTY-NOTICES.md') -Destination $application
        $licenses = Join-Path $application 'licenses'
        $null = New-Item -ItemType Directory -Path $licenses
        foreach ($file in @('LICENSE.txt','NOTICE.txt')) { Copy-Item -LiteralPath (Join-Path $env:NUGET_PACKAGES ('microsoft.web.webview2/1.0.4370.26/' + $file)) -Destination (Join-Path $licenses ('webview2-sdk-' + $file)) }
        $runtimeLicenseRoot = Join-Path $env:NUGET_PACKAGES 'microsoft.netcore.app.runtime.win-x64/10.0.15'
        foreach($file in @('LICENSE.TXT','THIRD-PARTY-NOTICES.TXT')) { if(Test-Path (Join-Path $runtimeLicenseRoot $file)) { Copy-Item (Join-Path $runtimeLicenseRoot $file) (Join-Path $licenses ('dotnet-' + $file)) } }
        [string[]]$migrations = @($files | Where-Object { $_.path -cmatch '/Migrations/' -or $_.path.StartsWith('database/migrations/') } | ForEach-Object { $_.path + ':' + $_.sha256 })
        [Array]::Sort($migrations, [StringComparer]::Ordinal)
        $schemaHash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes(($migrations -join "`n")))).ToLowerInvariant()
        $sequence = [int](& git -C $repo rev-list --count $SourceCommit)
        @{release=$release;sourceCommit=$SourceCommit;releaseSequence=$sequence;schemaFingerprint=$schemaHash} | ConvertTo-Json | Set-Content (Join-Path $application 'bundle.json') -Encoding utf8
        Run-Native $setup @('--verify-runtime',('"' + $application + '"')) 'isolated-runtime-verification'
        $prereq = Join-Path $package 'prerequisites'
        $null = New-Item -ItemType Directory -Path $prereq
        foreach ($file in @('VC_redist.x64.exe','WebView2RuntimeInstallerX64.exe')) { Copy-Item -LiteralPath (Join-Path $private ('downloads/' + $file)) -Destination $prereq }
        $output = Join-Path $job 'output'
        & $compiler @(('/DPackageRoot=' + $package),('/DOutputRoot=' + $output),('/DReleaseId=' + $release),('/DReleaseSequence=' + $sequence),('/DSchemaHash=' + $schemaHash),(Join-Path $deployment 'installer/pos.iss')) *> (Join-Path $job 'compiler.log')
        if ($LASTEXITCODE -ne 0) { throw 'Compiler gagal. Periksa compiler.log pada build privat.' }
        $installers = @(Get-ChildItem $output -Filter '*.exe')
        if ($installers.Count -ne 1) { throw 'Output installer harus tepat satu EXE.' }
        $installer = $installers[0]
        $hash = (Get-FileHash $installer.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        ($hash + '  ' + $installer.Name) | Set-Content (Join-Path $output ($installer.Name + '.sha256')) -Encoding ascii
        $tooling = @(Get-ChildItem $deployment -Recurse -File | Where-Object { $_.FullName -notmatch '\\(bin|obj)\\' } | Sort-Object FullName | ForEach-Object { @{path=$_.FullName.Substring($deployment.Length+1).Replace('\','/');sha256=(Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()} })
        @{kind='full-offline-installer-candidate';sourceCommit=$SourceCommit;toolingWorktreeChanged=[bool](& git -C $repo status --porcelain -- deployment/windows);
          tooling=$tooling;reusedBuild=$previousReport.sourceCommit;reuseVerified=$true;vendorLockSha256=(Get-FileHash (Join-Path $deployment 'components.lock.json') -Algorithm SHA256).Hash.ToLowerInvariant();
          installer=$installer.Name;sha256=$hash;bytes=$installer.Length;buildVerified=$true;installVerified=$false;cleanWindows='PENDING';signed=$false} | ConvertTo-Json -Depth 6 | Set-Content (Join-Path $job 'build-report.json') -Encoding utf8
        Write-Output ('INSTALLER=' + $installer.FullName)
        Write-Output ('SHA256=' + $hash)
    } finally { Pop-Location }
} finally {
    foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name,$saved[$name],'Process') }
}
