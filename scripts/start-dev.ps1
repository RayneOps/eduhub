$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
New-Item -ItemType Directory -Force 'backend/storage/preview' | Out-Null
$python=(Resolve-Path 'backend/.venv/Scripts/python.exe').Path
$env:API_RUN_SCHEDULER='false'
$env:ENVIRONMENT='development'
$env:SUPABASE_URL=''
$env:SUPABASE_SERVICE_ROLE_KEY=''
$api=Start-Process -WindowStyle Hidden -FilePath $python -ArgumentList '-m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8100' -PassThru -RedirectStandardOutput "$PWD/backend/storage/preview/api.log" -RedirectStandardError "$PWD/backend/storage/preview/api-error.log"
try {
 Start-Sleep 3
 if ($api.HasExited) {throw 'Check backend/storage/preview/api-error.log'}
 & "$PSScriptRoot/start-preview.ps1"
} finally {
 if (!$api.HasExited) {taskkill.exe /PID $api.Id /T /F | Out-Null}
}
