# Runs ARAM on this computer for trying changes before they go live.
#   powershell -ExecutionPolicy Bypass -File dev-local.ps1
# Store: http://localhost:5174   API: http://localhost:5050
# Uses the local test database only; the live site and its database are never touched.

$root = $PSScriptRoot
$dataDir = "$env:LOCALAPPDATA\ARAM\aram_dev"
$mongod = Get-ChildItem "$env:LOCALAPPDATA\Temp\aram-mongo-tools" -Recurse -Filter mongod.exe -ErrorAction SilentlyContinue | Select-Object -First 1

if (-not (Get-Process mongod -ErrorAction SilentlyContinue)) {
    if (-not $mongod) {
        Write-Host "Local MongoDB was not found. Put mongod.exe under $env:LOCALAPPDATA\Temp\aram-mongo-tools and run this again." -ForegroundColor Red
        exit 1
    }
    New-Item -ItemType Directory -Force $dataDir | Out-Null
    Start-Process $mongod.FullName -WindowStyle Hidden -ArgumentList @(
        '--dbpath', "`"$dataDir`"", '--bind_ip', '127.0.0.1', '--port', '27019',
        '--replSet', 'aramLocal', '--logpath', "`"$dataDir\mongo.log`"", '--logappend')
    Start-Sleep -Seconds 3
}

$api = @"
`$env:ARAM_DEV_DB='1'; `$env:NODE_ENV='development'; `$env:PORT='5050';
`$env:JWT_SECRET='local-dev-only-secret'; `$env:JWT_REFRESH_SECRET='local-dev-only-refresh';
`$env:CLIENT_URL='http://localhost:5174';
Set-Location '$root\backend'; node server.js
"@
$web = @"
`$env:VITE_API_URL='http://localhost:5050/api';
Set-Location '$root\frontend'; npx vite --port 5174 --strictPort
"@

Start-Process powershell -ArgumentList '-NoExit', '-Command', $api
Start-Process powershell -ArgumentList '-NoExit', '-Command', $web
Start-Sleep -Seconds 6
Start-Process 'http://localhost:5174'
