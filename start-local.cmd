@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules\vite\bin\vite.js" (
  echo Instalando dependencias... / Installing dependencies...
  call npm install
  if errorlevel 1 goto :install_error
)

echo Palworld Breeding Path
echo ES: Abre http://127.0.0.1:5199 en tu navegador. Para detener la app, presiona Ctrl+C.
echo EN: Open http://127.0.0.1:5199 in your browser. To stop the app, press Ctrl+C.
call npm run dev
if errorlevel 1 goto :dev_error
goto :eof

:install_error
echo.
echo ES: No se pudieron instalar las dependencias. Comprueba que Node.js 20 o superior esta instalado.
echo EN: The dependencies could not be installed. Check that Node.js 20 or later is installed.
pause
exit /b 1

:dev_error
echo.
echo ES: No se pudo iniciar la app. Comprueba que ninguna otra aplicacion usa el puerto 5199 y que Node.js esta instalado.
echo EN: The app could not start. Check that no other application is using port 5199 and that Node.js is installed.
pause
exit /b 1
