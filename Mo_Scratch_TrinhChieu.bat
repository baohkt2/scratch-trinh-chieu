@echo off
chcp 65001 >nul
setlocal
set "PORT=8601"
set "BUILD_DIR=%~dp0build"
set "SERVER_JS=%~dp0server.js"
set "URL=http://127.0.0.1:%PORT%/editor.html"

if not exist "%BUILD_DIR%\editor.html" (
    echo [Loi] Chua tim thay thu muc build\editor.html!
    echo Vui long chay lenh build truoc khi mo.
    pause
    exit /b 1
)

if not exist "%SERVER_JS%" (
    echo [Loi] Khong tim thay file server.js!
    pause
    exit /b 1
)

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if %errorlevel% neq 0 (
    echo Dang don tien trinh cu tren cong %PORT% va khoi dong may chu...
    powershell -NoProfile -Command "$pids = (Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue).OwningProcess | Sort-Object -Unique; foreach ($p in $pids) { if ($p -gt 0) { Stop-Process -Id $p -Force -ErrorAction SilentlyContinue } }"
    start "Scratch Trinh Chieu Server" /min node "%SERVER_JS%"
    powershell -NoProfile -Command "for ($i=0; $i -lt 20; $i++) { try { $r = Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 250 }; exit 1"
    if errorlevel 1 (
        echo [Loi] Khong the khoi dong may chu tai %URL%.
        pause
        exit /b 1
    )
)

start "" "%URL%"
endlocal
