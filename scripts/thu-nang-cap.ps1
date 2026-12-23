# Chỉ chạy trên máy ảo của GitHub Actions: cài bản đang phát hành, nâng cấp lên bản vừa đóng gói,
# kiểm tra dữ liệu học còn nguyên và ứng dụng mở được.
param([Parameter(Mandatory)][string]$OldVersion, [Parameter(Mandatory)][string]$NewVersion)
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "Script này chỉ dành cho GitHub Actions." }

function Install-Setup([string]$Path) {
  $p = Start-Process -FilePath $Path -ArgumentList "/S" -PassThru
  if (-not $p.WaitForExit(180000)) { $p.Kill(); throw "Bộ cài chạy quá 3 phút: $Path" }
  if ($p.ExitCode -ne 0) { throw "Bộ cài lỗi mã $($p.ExitCode): $Path" }
}

function Get-Installed {
  Get-ChildItem "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall" |
    ForEach-Object { Get-ItemProperty $_.PSPath } |
    Where-Object { $_.DisplayName -like "Toán THCS Pro*" }
}

New-Item -ItemType Directory -Force old | Out-Null
gh release download "v$OldVersion" --pattern "*.exe" --dir old --clobber
if ($LASTEXITCODE -ne 0) { throw "Không tải được bản v$OldVersion" }
Install-Setup (Resolve-Path "old/Toan-THCS-Pro-Setup-$OldVersion.exe").Path

$data = Join-Path $env:APPDATA "Toán THCS Pro"
New-Item -ItemType Directory -Force $data | Out-Null
$marker = Join-Path $data "kiem-tra-nang-cap.txt"
Set-Content $marker "giu-nguyen"

Install-Setup (Resolve-Path "releases/v$NewVersion/Toan-THCS-Pro-Setup-$NewVersion.exe").Path
$app = @(Get-Installed)
if ($app.Count -ne 1) { throw "Cần đúng 1 bản cài, thấy $($app.Count)" }
if ($app[0].DisplayVersion -ne $NewVersion) { throw "Sau nâng cấp là $($app[0].DisplayVersion), cần $NewVersion" }
if ((Get-Content $marker) -ne "giu-nguyen") { throw "Dữ liệu người dùng bị thay đổi khi nâng cấp" }

$exe = Get-ChildItem (Join-Path $env:LOCALAPPDATA "Programs") -Recurse -Filter "Toán THCS Pro.exe" | Select-Object -First 1
if (-not $exe) { throw "Không thấy tệp chạy sau khi cài" }
$proc = Start-Process $exe.FullName -PassThru
$deadline = (Get-Date).AddSeconds(45)
do {
  Start-Sleep -Milliseconds 500
  $proc.Refresh()
  if ($proc.HasExited) { throw "Ứng dụng tự tắt, mã $($proc.ExitCode)" }
} until ($proc.MainWindowTitle -like "*THCS*" -or (Get-Date) -gt $deadline)
if ($proc.MainWindowTitle -notlike "*THCS*") { throw "Không thấy cửa sổ ứng dụng sau 45 giây" }
Start-Sleep -Seconds 5
$proc.Refresh()
if ($proc.HasExited) { throw "Ứng dụng tự tắt sau khi mở" }
Write-Host "OK: v$OldVersion -> v$NewVersion, cửa sổ '$($proc.MainWindowTitle)'"
Stop-Process -Id $proc.Id -Force
