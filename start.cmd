@echo off
rem MehrAva one-click local start: double-click to install, migrate, build and open the site.
title MehrAva
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and try again.
  pause
  exit /b 1
)

node scripts\start.mjs
if errorlevel 1 pause
