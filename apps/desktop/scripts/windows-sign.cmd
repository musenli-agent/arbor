@echo off
setlocal DisableDelayedExpansion
set "signTool=%ARBOR_DESKTOP_WINDOWS_SIGNTOOL%"
set "certificateFile=%ARBOR_DESKTOP_WINDOWS_CER_FILE%"
set "tokenPin=%ARBOR_DESKTOP_WINDOWS_TOKEN_PIN%"
set "keyContainer=%ARBOR_DESKTOP_WINDOWS_KEY_CONTAINER%"
set "targetFile=%ARBOR_DESKTOP_WINDOWS_SIGN_TARGET%"
set "appendSignature="
if "%ARBOR_DESKTOP_WINDOWS_SIGN_APPEND%"=="1" set "appendSignature=/as"
set "ARBOR_DESKTOP_WINDOWS_SIGNTOOL="
set "ARBOR_DESKTOP_WINDOWS_CER_FILE="
set "ARBOR_DESKTOP_WINDOWS_TOKEN_PIN="
set "ARBOR_DESKTOP_WINDOWS_KEY_CONTAINER="
set "ARBOR_DESKTOP_WINDOWS_SIGN_TARGET="
set "ARBOR_DESKTOP_WINDOWS_SIGN_APPEND="
set "signTool=" & set "certificateFile=" & set "tokenPin=" & set "keyContainer=" & set "targetFile=" & set "appendSignature=" & "%signTool%" sign /v /fd sha256 /f "%certificateFile%" /kc "[{{%tokenPin%}}]=%keyContainer%" /csp "eToken Base Cryptographic Provider" %appendSignature% "%targetFile%"
exit /b %errorlevel%
