@echo off
setlocal enableextensions
title Anime MVP - Backend + Cloudflare Tunnel
cd /d "%~dp0"

set CLOUDFLARED=C:\Users\david\AppData\Local\cloudflared\cloudflared.exe

echo [1/3] Controllo backend (porta 3000)...
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo       backend spento - avvio: node P08\backend\src\server.js
    start "Anime MVP - Backend" cmd /c "node P08\backend\src\server.js & pause"
) else (
    echo       backend gia in ascolto su porta 3000 - avvio saltato
)

echo [2/3] Attendo 5 secondi (avvio del backend)...
timeout /t 5 /nobreak >nul

echo [3/3] Avvio Cloudflare quick tunnel...
start "Anime MVP - Cloudflare Tunnel" cmd /c ":tunnelloop & %CLOUDFLARED% tunnel --url http://localhost:3000 --no-autoupdate & if errorlevel 1 (echo&echo Tunnel non attivo (rate-limit 429 o rete): riprovo tra 20 secondi...&timeout /t 20 /nobreak >nul&goto tunnelloop) & pause"

echo.
echo Avvio completato. Nelle finestre aperte:
echo   - "Anime MVP - Backend": log del server Node (:3000)
echo   - "Anime MVP - Cloudflare Tunnel": mostra l'URL https://....trycloudflare.com
echo.
echo NOTA: il quick tunnel ha un URL DIVERSO a ogni avvio. Se e' diverso
echo da quello incorporato nell'APK, l'app non raggiunge il backend: serve
echo ricostruire l'APK con il nuovo URL (o passare a un named tunnel con
echo un dominio proprio per avere un URL stabile).
echo.
pause