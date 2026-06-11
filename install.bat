@echo off
cd /d "C:\Users\aasir\OneDrive\Desktop\Quantumronics\PKI Task\auth-dashboard\backend"
echo Installing backend packages...
npm install express pg jsonwebtoken bcryptjs cookie-parser cors dotenv express-validator passport passport-google-oauth20 passport-github2 openid-client express-session
echo Backend install exit code: %ERRORLEVEL%
echo BACKEND_DONE > install-status.txt
