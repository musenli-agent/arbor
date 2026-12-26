@echo off
setlocal DisableDelayedExpansion
set "ELECTRON_RUN_AS_NODE=1"
"%~dp0..\..\..\..\Arbor.exe" --expose-internals "%~dp0..\..\..\app.asar\arbor\node_modules\@musenli/arbor\arbor-desktop-host\lib\cli.js" %*
exit /b %errorlevel%
