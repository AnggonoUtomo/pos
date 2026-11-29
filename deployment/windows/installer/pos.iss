#ifndef PackageRoot
  #error PackageRoot must point to the verified private package.
#endif
#ifndef OutputRoot
  #error OutputRoot is required.
#endif
#ifndef ReleaseId
  #error ReleaseId is required.
#endif
#ifndef SchemaHash
  #error SchemaHash is required.
#endif
#ifndef ReleaseSequence
  #error ReleaseSequence is required.
#endif

[Setup]
AppId={{BC75B6D2-91E4-4685-B0D1-A1245C721190}
AppName=POS Modular ERP-Lite
AppVersion=0.1.{#ReleaseSequence}
VersionInfoVersion=0.1.{#ReleaseSequence}.0
VersionInfoProductVersion=0.1.{#ReleaseSequence}
VersionInfoDescription=POS Modular ERP-Lite Installer
AppVerName=POS Modular ERP-Lite ({#ReleaseId})
AppPublisher=POS Modular ERP-Lite
DefaultDirName={autopf64}\POS
DefaultGroupName=POS
DisableProgramGroupPage=yes
AllowNoIcons=yes
PrivilegesRequired=admin
ArchitecturesAllowed=x64os
ArchitecturesInstallIn64BitMode=x64os
MinVersion=10.0.22000
Compression=lzma2/fast
SolidCompression=yes
LZMANumBlockThreads=2
LZMADictionarySize=4096
OutputDir={#OutputRoot}
OutputBaseFilename=POS-Setup-{#ReleaseId}-win-x64
SetupMutex=POSStandaloneInstaller
CloseApplications=yes
RestartApplications=no
UninstallDisplayIcon={app}\desktop\Pos.Desktop.exe
LicenseFile={#PackageRoot}\THIRD-PARTY-NOTICES.md
WizardStyle=modern
SetupLogging=no

[Languages]
Name: english; MessagesFile: compiler:Default.isl

[Tasks]
Name: desktopicon; Description: "Buat shortcut kasir POS di desktop"; GroupDescription: "Shortcut:"
Name: vcredist; Description: "Pasang Visual C++ runtime resmi jika diperlukan"; GroupDescription: "Prasyarat offline (MySQL dipasang manual):"
Name: webview; Description: "Pasang/perbarui WebView2 Runtime resmi jika diperlukan"; GroupDescription: "Prasyarat offline (MySQL dipasang manual):"

[Files]
Source: "{#PackageRoot}\application\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#PackageRoot}\prerequisites\VC_redist.x64.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall
Source: "{#PackageRoot}\prerequisites\WebView2RuntimeInstallerX64.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall

[Icons]
Name: "{group}\POS Kasir"; Filename: "{app}\desktop\Pos.Desktop.exe"
Name: "{autodesktop}\POS Kasir"; Filename: "{app}\desktop\Pos.Desktop.exe"; Tasks: desktopicon
Name: "{group}\Pengelola Server POS (Administrator)"; Filename: "{app}\tools\Pos.Setup.exe"; Parameters: "--manage ""{app}"""; Flags: runmaximized
Name: "{group}\Repair dan Konfigurasi POS (Administrator)"; Filename: "{app}\tools\Pos.Setup.exe"; Parameters: "--configure ""{app}"""
Name: "{group}\Panduan Instalasi"; Filename: "{app}\INSTALLER-WINDOWS.md"

[UninstallDelete]
Type: files; Name: "{app}\.pos-operation.lock"
Type: files; Name: "{app}\.pos-installation.json"
Type: files; Name: "{app}\desktop\desktop.json"

[Code]
var
  Configured: Boolean;

function HasVCRuntime(): Boolean;
var Installed, Major, Minor, Build: Cardinal;
begin
  Result := RegQueryDWordValue(HKLM64, 'SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64', 'Installed', Installed) and (Installed = 1)
    and RegQueryDWordValue(HKLM64, 'SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64', 'Major', Major)
    and RegQueryDWordValue(HKLM64, 'SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64', 'Minor', Minor)
    and RegQueryDWordValue(HKLM64, 'SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64', 'Bld', Build)
    and ((Major > 14) or ((Major = 14) and ((Minor > 52) or ((Minor = 52) and (Build >= 37029)))));
end;

function HasWebView(): Boolean;
var V: String; P: Integer;
begin
  Result := False;
  if RegQueryStringValue(HKLM32, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', V) then begin
    P := Pos('.', V);
    if P > 0 then Result := StrToIntDef(Copy(V, 1, P - 1), 0) >= 158;
  end;
end;

function InitializeSetup(): Boolean;
begin
  Result := not WizardSilent;
  if not Result then MsgBox('Setup awal memerlukan wizard lokal untuk credential privat dan persetujuan opsi OS. Silent install tidak tersedia.', mbError, MB_OK);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var Code: Integer; Root: String; Entry: TFindRec; NonEmpty: Boolean;
begin
  Result := '';
  Root := ExpandConstant('{app}');
  NonEmpty := False;
  if FindFirst(Root + '\*', Entry) then begin
    try
      repeat
        if (Entry.Name <> '.') and (Entry.Name <> '..') then NonEmpty := True;
      until NonEmpty or not FindNext(Entry);
    finally
      FindClose(Entry);
    end;
  end;
  if NonEmpty and not FileExists(Root + '\.pos-installation.json') then begin
    Result := 'Folder tujuan sudah berisi POS tanpa ownership yang dikenali. Tidak menimpa; pilih folder baru atau periksa admin.';
    exit;
  end;
  if FileExists(Root + '\.pos-installation.json') then begin
    if not Exec(Root + '\tools\Pos.Setup.exe', '--prepare-update "' + Root + '" {#SchemaHash} {#ReleaseSequence}', Root, SW_HIDE, ewWaitUntilTerminated, Code) or (Code <> 0) then
      Result := 'Backup/ownership/schema gate update gagal. Installer belum menimpa aplikasi; periksa pengelola POS.';
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var Code: Integer; Root: String;
begin
  if CurStep = ssPostInstall then begin
    Root := ExpandConstant('{app}');
    if not HasVCRuntime() then begin
      if not WizardIsTaskSelected('vcredist') then RaiseException('Visual C++ runtime belum siap. Pilih prasyarat atau siapkan manual.');
      if not Exec(ExpandConstant('{tmp}\VC_redist.x64.exe'), '/install /quiet /norestart', '', SW_HIDE, ewWaitUntilTerminated, Code) or
        ((Code <> 0) and (Code <> 3010) and (Code <> 1638)) then RaiseException('Instalasi Visual C++ belum berhasil.');
      if Code = 3010 then RaiseException('Windows memerlukan restart setelah runtime. Restart secara manual lalu jalankan installer lagi; database belum diinisialisasi.');
    end;
    if not HasWebView() then begin
      if not WizardIsTaskSelected('webview') then RaiseException('WebView2 Runtime belum siap. Pilih prasyarat atau siapkan manual.');
      if not Exec(ExpandConstant('{tmp}\WebView2RuntimeInstallerX64.exe'), '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, Code) or
        ((Code <> 0) and (Code <> 1638)) then RaiseException('Instalasi WebView2 Runtime belum berhasil.');
    end;
    Configured := Exec(Root + '\tools\Pos.Setup.exe', '--configure "' + Root + '"', Root, SW_SHOW, ewWaitUntilTerminated, Code) and (Code = 0);
    if not Configured then MsgBox('Berkas POS terpasang, tetapi konfigurasi belum selesai dan POS belum siap. Jalankan shortcut Repair. Data/key/database parsial dipertahankan, bukan dihapus atau direset.', mbError, MB_OK);
  end;
end;

function InitializeUninstall(): Boolean;
var Code: Integer; Root: String;
begin
  Root := ExpandConstant('{app}');
  Result := Exec(Root + '\tools\Pos.Setup.exe', '--uninstall-owned "' + Root + '"', Root, SW_HIDE, ewWaitUntilTerminated, Code) and (Code = 0);
  if not Result then MsgBox('Uninstall ditolak karena ownership/service belum aman. Tidak menghapus database atau data toko. Hubungi admin.', mbError, MB_OK);
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if (CurPageID = wpFinished) and Configured then WizardForm.FinishedLabel.Caption :=
    'POS berhasil dikonfigurasi. Buka shortcut POS Kasir. Data, media, backup dan MySQL tidak dihapus saat uninstall. Untuk LAN, perangkat lain harus mempercayai CA publik instalasi dan memakai alamat toko yang benar.';
  if (CurPageID = wpFinished) and not Configured then WizardForm.FinishedLabel.Caption :=
    'POS BELUM SIAP. Berkas aplikasi sudah terpasang tetapi konfigurasi gagal atau dibatalkan. Gunakan shortcut Repair dengan administrator. Akun/key/database parsial tidak direset.';
end;

function GetCustomSetupExitCode(): Integer;
begin
  if Configured then Result := 0 else Result := 2;
end;
