@echo off
echo =====================================================================
echo           Starting KYC SmartCheck - AI-Powered Onboarding
echo =====================================================================
echo.

echo [1/3] Starting Python Flask AI Engine on port 5001...
start "KYC SmartCheck - AI Engine (Port 5001)" cmd /k "cd ai-service && python app.py"

echo [2/3] Starting Node/Express Backend on port 5000...
start "KYC SmartCheck - Backend API (Port 5000)" cmd /k "cd backend && npm start"

echo [3/3] Starting React Vite Frontend on port 3000...
start "KYC SmartCheck - Frontend (Port 3000)" cmd /k "cd frontend && npm run dev"

echo.
echo =====================================================================
echo All services launched!
echo Open your browser at: http://localhost:3000
echo Default Reviewer: reviewer@kycsmartcheck.com / ReviewerPass123!
echo Default Customer: john.doe@example.com / CustomerPass123!
echo =====================================================================
