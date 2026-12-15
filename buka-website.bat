@echo off
echo Menjalankan server lokal MYBABEKU di http://localhost:8080 ...
start "" http://localhost:8080
python -m http.server 8080
pause
