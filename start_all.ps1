Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "          Starting KYC SmartCheck - AI-Powered Onboarding             " -ForegroundColor White
Write-Host "=====================================================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Starting Python Flask AI Engine on port 5001..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\hp\Desktop\Customer Onboarding\ai-service'; python app.py"

Write-Host "[2/3] Starting Node/Express Backend on port 5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\hp\Desktop\Customer Onboarding\backend'; npm start"

Write-Host "[3/3] Starting React Vite Frontend on port 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\hp\Desktop\Customer Onboarding\frontend'; npm run dev"

Write-Host "`n=====================================================================" -ForegroundColor Green
Write-Host "All 3 microservices have been launched in separate terminal windows!" -ForegroundColor Green
Write-Host "Access the application at: http://localhost:3000" -ForegroundColor White
Write-Host "Reviewer login: reviewer@kycsmartcheck.com / ReviewerPass123!" -ForegroundColor Cyan
Write-Host "Customer login: john.doe@example.com / CustomerPass123!" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Green
