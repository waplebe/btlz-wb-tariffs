# Тест приложения: сборка и запуск в Docker
# Запуск: .\test.ps1
# Требуется: Docker Desktop запущен, .env создан из example.env

$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot

Write-Host "[1/4] Проверка Docker..." -ForegroundColor Cyan
$docker = Get-Command docker -ErrorAction SilentlyContinue
if (-not $docker) {
    Write-Host "Ошибка: docker не найден в PATH. Установите Docker Desktop и перезапустите терминал." -ForegroundColor Red
    exit 1
}

try {
    docker info 2>&1 | Out-Null
} catch {
    Write-Host "Ошибка: Docker daemon не запущен. Запустите Docker Desktop и повторите." -ForegroundColor Red
    exit 1
}
Write-Host "OK" -ForegroundColor Green

# Используем docker-compose (если есть) или docker compose
$composeCmd = $null
if (Get-Command docker-compose -ErrorAction SilentlyContinue) { $composeCmd = "docker-compose" }
elseif ((docker compose version 2>$null) -match "compose") { $composeCmd = "docker compose" }
if (-not $composeCmd) {
    Write-Host "Ошибка: нужен docker-compose или 'docker compose'. Установите Docker Desktop с Compose." -ForegroundColor Red
    exit 1
}

Write-Host "[2/4] Остановка старых контейнеров..." -ForegroundColor Cyan
Set-Location $projectRoot
& $composeCmd down 2>$null
Write-Host "OK" -ForegroundColor Green

Write-Host "[3/4] Сборка и запуск (postgres + app)..." -ForegroundColor Cyan
& $composeCmd up --build -d 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Ошибка сборки/запуска. См. вывод выше." -ForegroundColor Red
    exit 1
}

Write-Host "Ожидание запуска (30 сек)..." -ForegroundColor Gray
Start-Sleep -Seconds 30

Write-Host "[4/4] Проверка логов и БД..." -ForegroundColor Cyan
& $composeCmd logs --tail=30 app 2>&1

Write-Host "`nПроверка таблицы wb_box_tariffs:" -ForegroundColor Cyan
docker exec postgres psql -U postgres -d postgres -t -c "SELECT date, jsonb_array_length(data) AS cnt FROM wb_box_tariffs ORDER BY date DESC LIMIT 3;" 2>&1

Write-Host "`nТест завершён. Контейнеры работают в фоне. Остановить: $composeCmd down" -ForegroundColor Green
