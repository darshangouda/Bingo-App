@echo off
:: Show current status
git status

:: Stage all changes
git add .

:: Ask user for commit message
set /p commitmsg=Enter commit message: 

:: Commit with user input
git commit -m "%commitmsg%"

:: Push to main branch
git push -u origin main

pause
