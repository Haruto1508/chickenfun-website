# ==============================================================================
# 🍗 CHICKENFUN - AUTOMATED BACKEND TEST RUNNER SCRIPT (POWERSHELL)
# ==============================================================================
# Hướng dẫn sử dụng:
# 1. Chạy toàn bộ test tất cả Microservices:
#    .\test-backend.ps1
#
# 2. Chạy riêng một Microservice cụ thể:
#    .\test-backend.ps1 -Service voucher-service
#    .\test-backend.ps1 -Service user-service
#    .\test-backend.ps1 -Service order-service
#    .\test-backend.ps1 -Service product-service
#    .\test-backend.ps1 -Service eureka-server
# ==============================================================================

param (
    [string]$Service = "all"
)

Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "🍗 CHICKENFUN - BACKEND UNIT & MOCKITO TEST RUNNER" -ForegroundColor Yellow
Write-Host "======================================================" -ForegroundColor Cyan

# Đường dẫn đến công cụ Maven
$mvnPath = "mvn"
if (Test-Path "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd") {
    $mvnPath = "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.2\plugins\maven-plugin\lib\maven3\bin\mvn.cmd"
}

if ($Service -eq "all") {
    Write-Host "🚀 Đang thực thi toàn bộ bài test cho TẤT CẢ các Microservices..." -ForegroundColor Green
    & $mvnPath test -f backend/pom.xml
} else {
    Write-Host "🚀 Đang thực thi bài test cho service: $Service..." -ForegroundColor Green
    & $mvnPath test -f "backend/$Service/pom.xml"
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n======================================================" -ForegroundColor Green
    Write-Host "✅ TẤT CẢ CÁC BÀI TEST ĐỀU ĐÃ ĐẠT (100% BUILD SUCCESS)!" -ForegroundColor Green
    Write-Host "======================================================" -ForegroundColor Green
} else {
    Write-Host "`n======================================================" -ForegroundColor Red
    Write-Host "❌ CÓ BÀI TEST THẤT BẠI. VUI LÒNG KIỂM TRA LOG Ở TRÊN." -ForegroundColor Red
    Write-Host "======================================================" -ForegroundColor Red
}
