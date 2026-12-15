@echo off
cd "c:\\Users\\ADMIN\\Desktop\\zt-lounge-system\\zt-lounge-admin"
git add -A
git commit -m "Admin hardening changes"
git push origin fix/admin-hardening
echo Changes pushed to GitHub successfully!
pause