Write-Host "Starting all 4 portals..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd citizen-portal; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd provider-portal; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd admin-portal; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd employee-portal; npm run dev"

Write-Host "All 4 portals have been launched!" -ForegroundColor Green
