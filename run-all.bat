@echo off
echo Starting all 4 portals...
start "Citizen Portal (Port 5173)" cmd /k "cd citizen-portal && npm run dev"
start "Provider Portal (Port 5174)" cmd /k "cd provider-portal && npm run dev"
start "Admin Portal (Port 5175)" cmd /k "cd admin-portal && npm run dev"
start "Employee Portal (Port 5176)" cmd /k "cd employee-portal && npm run dev"
