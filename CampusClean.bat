
@echo off
title CampusClean - Spark + React Launcher

cd /d "%~dp0"

echo.
echo ==========================================
echo       CAMPUSCLEAN PROJECT LAUNCHER
echo ==========================================
echo.

echo [1/3] Configuring Java...

set "JAVA_HOME=C:\Users\ACER\Downloads\OpenJDK25U-jdk_x64_windows_hotspot_25.0.5.1_2\jdk-25.0.5.1+2"
set "PATH=%JAVA_HOME%\bin;%PATH%"

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo ERROR: Java installation not found.
    pause
    exit /b 1
)

echo Java configured successfully.
echo.

echo [2/3] Running Apache Spark + Scala...

java -jar "%~dp0sbt-launch-1.11.7.jar" "run"

if errorlevel 1 (
    echo.
    echo ERROR: Spark execution failed.
    echo Please check the error messages above.
    pause
    exit /b 1
)

echo.
echo Spark analytics generated successfully.
echo.

echo [3/3] Starting CampusClean React dashboard...

powershell.exe -NoProfile -WindowStyle Hidden -Command "Start-Process -FilePath 'cmd.exe' -ArgumentList '/c cd /d ""%~dp0"" ^&^& npm run dev -- --host 127.0.0.1' -WindowStyle Hidden"

timeout /t 5 /nobreak >nul

start "" "http://localhost:5173/"

echo.
echo CampusClean dashboard launched!
echo.
exit
