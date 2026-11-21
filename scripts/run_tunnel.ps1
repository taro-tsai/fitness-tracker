# Cloudflare Quick Tunnel 啟動腳本
$ErrorActionPreference = "Continue"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Split-Path -Parent $scriptDir
Set-Location $projectDir

# 結束可能佔用 3000 port 的舊行程
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# 1. 啟動 Vite Preview
Write-Host "正在啟動 Web 服務..."
$server = Start-Process -FilePath "npm.cmd" -ArgumentList "run","preview" -PassThru -NoNewWindow
Start-Sleep -Seconds 3

# 2. 啟動 Cloudflare Quick Tunnel (使用 http2 協議)
Write-Host "正在建立 Cloudflare 安全加密通道 (HTTP/2)..."
$cloudflaredCmd = "npx --yes cloudflared tunnel --protocol http2 --url http://127.0.0.1:3000"

$logFile = "$projectDir\scripts\tunnel.log"
if (Test-Path $logFile) { Remove-Item $logFile -Force }

$tunnelProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c $cloudflaredCmd > `"$logFile`" 2>&1" -PassThru

# 等候網址產生 (最多 15 秒)
$tunnelUrl = $null
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $logFile) {
        $content = Get-Content $logFile -Raw -ErrorAction SilentlyContinue
        if ($content -match "https://[a-zA-Z0-9-]+\.trycloudflare\.com") {
            $tunnelUrl = $matches[0]
            break
        }
    }
}

if ($tunnelUrl) {
    Set-Content -Path "$projectDir\scripts\tunnel-url.txt" -Value $tunnelUrl
    Write-Host "=========================================="
    Write-Host "🎉 線上專屬試用網址已生成："
    Write-Host $tunnelUrl
    Write-Host "=========================================="
} else {
    Write-Host "未能及時擷取到 Tunnel 網址，請查看 $logFile"
}

# 維持執行
Wait-Process -Id $tunnelProcess.Id
