$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$portOwner = Get-NetTCPConnection -State Listen -LocalAddress 127.0.0.1 -LocalPort 3100 -ErrorAction SilentlyContinue
if (!$portOwner) { return }
$web = Get-CimInstance Win32_Process -Filter "ProcessId=$($portOwner.OwningProcess)"
if ($web.Name -ne 'node.exe' -or !$web.CommandLine.Contains($root)) {throw 'Unexpected web listener. No process stopped.'}
$runner = Get-CimInstance Win32_Process -Filter "ProcessId=$($web.ParentProcessId)"
if ($runner.Name -ne 'node.exe' -or $runner.CommandLine -notmatch 'next.*dev.*3100') {throw 'Unexpected Next parent. No process stopped.'}
$launcher = Get-CimInstance Win32_Process -Filter "ProcessId=$($runner.ParentProcessId)"
if ($launcher.CommandLine -notmatch 'start-dev\.ps1') {throw 'Unexpected launcher. No process stopped.'}
taskkill.exe /PID $runner.ProcessId /T /F
# The PowerShell launcher's finally block closes its own Uvicorn process.
