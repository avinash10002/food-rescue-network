@echo off
setlocal

set "ROOT=%~dp0"
set "SERVER_DIR=%ROOT%server"
set "CLIENT_DIR=%ROOT%client"

if not exist "%SERVER_DIR%\package.json" (
    echo Server package.json was not found in:
    echo %SERVER_DIR%
    exit /b 1
)

if not exist "%CLIENT_DIR%\package.json" (
    echo Client package.json was not found in:
    echo %CLIENT_DIR%
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo npm is not available in PATH.
    exit /b 1
)

echo ============================================
echo    FOOD RESCUE NETWORK - STARTUP
echo ============================================
echo.

call :is_port_in_use 5000
if "%PORT_IN_USE%"=="1" (
    echo [1/2] Backend already appears to be running on port 5000.
) else (
    echo [1/2] Starting backend...
    start "FRN Backend" /D "%SERVER_DIR%" cmd /k "npm run dev"
)

call :is_port_in_use 3000
if "%PORT_IN_USE%"=="1" (
    echo [2/2] Frontend already appears to be running on port 3000.
) else (
    call :is_port_in_use 3001
    if "%PORT_IN_USE%"=="1" (
        echo [2/2] Frontend already appears to be running on port 3001.
    ) else (
        echo [2/2] Starting frontend...
        start "FRN Frontend" /D "%CLIENT_DIR%" cmd /k "npm run dev"
    )
)

echo.
echo Backend  : http://localhost:5000
echo Health   : http://localhost:5000/api/health
echo Frontend : http://localhost:3000
echo Note     : If port 3000 is busy, Next.js may use port 3001.
echo.
echo ============================================
echo    Waiting 8 seconds for servers to start...
echo ============================================
timeout /t 8 /nobreak >nul

echo.
echo Opening login page in TWO separate browser sessions for multi-role testing...
echo   Window 1 (Normal)   : Use for NGO / Admin login
echo   Window 2 (Incognito): Use for Volunteer / Donor login
echo.

REM Open normal browser window (session 1)
start "" "http://localhost:3000/login"

REM Wait a moment then open incognito window (session 2) — works for Chrome & Edge
timeout /t 2 /nobreak >nul

REM Try Chrome incognito first, then Edge InPrivate, then fallback to normal
where chrome >nul 2>&1
if not errorlevel 1 (
    start "" "chrome" --incognito "http://localhost:3000/login"
    goto :opened
)

REM Try Chrome from common install paths
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --incognito "http://localhost:3000/login"
    goto :opened
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --incognito "http://localhost:3000/login"
    goto :opened
)
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --incognito "http://localhost:3000/login"
    goto :opened
)

REM Try Microsoft Edge InPrivate
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --inprivate "http://localhost:3000/login"
    goto :opened
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --inprivate "http://localhost:3000/login"
    goto :opened
)

echo [WARN] Could not find Chrome or Edge for incognito/InPrivate.
echo        Opening a second normal window instead - use a different browser manually.
start "" "http://localhost:3000/login"

:opened
echo.
echo ============================================
echo  DEMO CREDENTIALS (all password: demo123)
echo ============================================
echo   Donor     : donor@demo.com
echo   NGO       : ngo@demo.com
echo   Volunteer : volunteer@demo.com
echo   Admin     : admin@demo.com
echo ============================================
echo.
exit /b 0

:is_port_in_use
set "PORT_IN_USE=0"
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /r /c:":%~1 .*LISTENING"') do (
    set "PORT_IN_USE=1"
    goto :eof
)
goto :eof
