@echo off
setlocal
echo ========================================================
echo   BORRADO TOTAL Y RE-CONSTRUCCION (MODO NUCLEAR)
echo ========================================================
echo.

echo [1/5] ELIMINANDO INSTALACIONES PREVIAS...
if exist dist (rmdir /s /q dist)
if exist dist_electron (rmdir /s /q dist_electron)
if exist node_modules (rmdir /s /q node_modules)
if exist package-lock.json (del /f /q package-lock.json)

echo [2/5] INSTALANDO DEPENDENCIAS (Esto puede tardar unos minutos)...
call npm install

echo [3/5] COMPILANDO FRONTEND (Vite)...
call npm run build

if not exist dist\index.html (
    echo.
    echo [!] ERROR CRITICO: No se pudo generar el build.
    echo Revisa si hay errores arriba.
    pause
    exit /b
)

echo [4/5] CREANDO INSTALADOR (.EXE)...
call npm run build-installer

echo.
echo [5/5] ¡LISTO!
echo Tu nuevo instalador es: dist_electron\KioscoCajero_Instalador.exe
echo.
echo POR FAVOR: Desinstala el programa "Software" antes de correr este.
pause
