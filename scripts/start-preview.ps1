param([switch]$DatabaseOnly)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$name='rayneops-eduhub-local'
$storage=Join-Path $PWD 'backend/storage/preview'
New-Item -ItemType Directory -Force $storage | Out-Null
$passwordPath=Join-Path $storage 'db.key'
if (!(Test-Path -LiteralPath $passwordPath)) {
    [IO.File]::WriteAllText($passwordPath, [guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N'))
}
$env:POSTGRES_PASSWORD=[IO.File]::ReadAllText($passwordPath).Trim()
if ((docker ps -a --format '{{.Names}}') -contains $name) {
    $labels=docker inspect --format '{{json .Config.Labels}}' $name | ConvertFrom-Json
    if ($labels.'rayneops.eduhub.preview' -ne 'yes') {throw 'Container name already in use'}
    docker start $name | Out-Null
} else {
    docker run -d --name $name --label rayneops.eduhub.preview=yes -p 127.0.0.1:54982:5432 -e POSTGRES_PASSWORD -e POSTGRES_DB=eduhub_preview -v rayneops-eduhub-local-data:/var/lib/postgresql/data postgres:16-alpine | Out-Null
}
if ($LASTEXITCODE) {throw 'Cannot start local PostgreSQL'}
foreach($i in 1..60) {
    docker exec $name pg_isready -h 127.0.0.1 -U postgres -d eduhub_preview | Out-Null
    if (!$LASTEXITCODE) {break}
    Start-Sleep 1
}
if ($LASTEXITCODE) {throw 'Local PostgreSQL is not ready'}
Get-Content -Raw 'supabase/migrations/0007_learning.sql' | docker exec -i $name psql -X -U postgres -d eduhub_preview -1 -v ON_ERROR_STOP=1
if ($LASTEXITCODE) {throw 'Could not initialise preview schema'}
if ($DatabaseOnly) {return}
$env:EDUHUB_LOCAL_PREVIEW='yes'
$env:EDUHUB_DATABASE_URL="postgresql://postgres:$env:POSTGRES_PASSWORD@127.0.0.1:54982/eduhub_preview"
Remove-Item Env:\POSTGRES_PASSWORD
$env:NEXT_PUBLIC_SUPABASE_URL='http://127.0.0.1:54983'
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY='sb_publishable_isolated_preview'
$env:NEXT_PUBLIC_API_URL='http://127.0.0.1:54983'
$env:NEXT_PUBLIC_SITE_URL='http://127.0.0.1:3100'
$env:NEXT_TELEMETRY_DISABLED='1'
Set-Location frontend
node release/kiosk.mjs
node node_modules/next/dist/bin/next dev -H 127.0.0.1 -p 3100
