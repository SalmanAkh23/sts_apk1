# ============================================
# Test Auth API - PowerShell Script
# ============================================
# Pastikan server sudah berjalan: npm run dev
# ============================================

$BASE_URL = "http://localhost:4000"

Write-Host "`n=== 1. Health Check ===" -ForegroundColor Cyan
Invoke-RestMethod -Uri "$BASE_URL/" -Method Get | ConvertTo-Json

Write-Host "`n=== 2. Register User Baru ===" -ForegroundColor Cyan
$registerBody = @{ username = "testuser"; password = "test123" } | ConvertTo-Json
try {
    $registerRes = Invoke-RestMethod -Uri "$BASE_URL/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host ($registerRes | ConvertTo-Json)
    $token = $registerRes.token
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== 3. Login ===" -ForegroundColor Cyan
$loginBody = @{ username = "testuser"; password = "test123" } | ConvertTo-Json
try {
    $loginRes = Invoke-RestMethod -Uri "$BASE_URL/login" -Method Post -Body $loginBody -ContentType "application/json"
    Write-Host ($loginRes | ConvertTo-Json)
    $token = $loginRes.token
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== 4. Get /me (Verifikasi Token) ===" -ForegroundColor Cyan
if ($token) {
    try {
        $meRes = Invoke-RestMethod -Uri "$BASE_URL/me" -Method Get -Headers @{ Authorization = "Bearer $token" }
        Write-Host ($meRes | ConvertTo-Json)
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "Tidak ada token, skip..." -ForegroundColor Yellow
}

Write-Host "`n=== 5. Get /users (Semua User) ===" -ForegroundColor Cyan
try {
    $usersRes = Invoke-RestMethod -Uri "$BASE_URL/users" -Method Get
    Write-Host ($usersRes | ConvertTo-Json)
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Selesai ===" -ForegroundColor Green
