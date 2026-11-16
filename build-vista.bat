@echo off
title VISTA - build the Windows installer
cd /d "%~dp0"
set LOG=build-vista.log
echo Building VISTA. Everything is written to %LOG%.
echo.

echo Closing anything still holding the previous build open...
taskkill /f /im app-builder.exe >nul 2>&1
taskkill /f /im VISTA.exe >nul 2>&1
taskkill /f /im electron.exe >nul 2>&1
ping -n 3 127.0.0.1 >nul

if exist release rd /s /q release
set OUT=release
if exist release set OUT=release-build
if exist "%OUT%" rd /s /q "%OUT%"
if exist "%OUT%" (
  echo Could not clear %OUT% either. Reboot and run this script again.
  pause
  exit /b 1
)
echo Output folder: %OUT%
echo.

echo Building - this takes a few minutes...
call npm run build > "%LOG%" 2>&1
call npx electron-builder --win -c.directories.output=%OUT% >> "%LOG%" 2>&1
if exist "%OUT%\*.exe" goto :done
echo.
echo First attempt did not produce an exe - retrying without executable signing
echo (Windows blocks the signing toolchain unless Developer Mode is on).
call npx electron-builder --win -c.directories.output=%OUT% -c.win.signAndEditExecutable=false >> "%LOG%" 2>&1
:done

echo ---------- last lines of the build log ----------
powershell -NoProfile -Command "Get-Content -Tail 30 build-vista.log"
echo ------------------------------------------------
if exist "%OUT%\*.exe" (
  echo BUILD OK. Installers in %OUT%:
  dir /b "%OUT%\*.exe"
) else (
  echo BUILD DID NOT PRODUCE AN EXE - see %LOG%.
)
echo.
pause
