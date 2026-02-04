#!/usr/bin/env pwsh
# Netlify Deployment Script for PST Portal
# This script helps deploy the app securely to Netlify

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PST Portal - Netlify Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Netlify CLI is installed
Write-Host "Checking Netlify CLI..." -ForegroundColor Yellow
$netlifyVersion = netlify --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Netlify CLI not found. Installing..." -ForegroundColor Red
    npm install -g netlify-cli
} else {
    Write-Host "✅ Netlify CLI installed: $netlifyVersion" -ForegroundColor Green
}

Write-Host ""

# Check if logged in
Write-Host "Checking Netlify authentication..." -ForegroundColor Yellow
$statusOutput = netlify status 2>&1
if ($statusOutput -match "Not logged in") {
    Write-Host "❌ Not logged in to Netlify" -ForegroundColor Red
    Write-Host "Please run: netlify login" -ForegroundColor Yellow
    Write-Host ""
    $login = Read-Host "Would you like to login now? (y/n)"
    if ($login -eq "y") {
        netlify login
    } else {
        Write-Host "Exiting. Please login and run this script again." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Logged in to Netlify" -ForegroundColor Green
}

Write-Host ""

# Check if site is linked
Write-Host "Checking site linkage..." -ForegroundColor Yellow
$siteInfo = netlify status 2>&1
if ($siteInfo -match "No site configured") {
    Write-Host "⚠️  No site linked to this project" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Choose an option:" -ForegroundColor Cyan
    Write-Host "1. Create a new site" -ForegroundColor White
    Write-Host "2. Link to an existing site" -ForegroundColor White
    Write-Host ""
    $choice = Read-Host "Enter your choice (1 or 2)"
    
    if ($choice -eq "1") {
        Write-Host "Creating new site..." -ForegroundColor Yellow
        netlify init
    } elseif ($choice -eq "2") {
        Write-Host "Linking to existing site..." -ForegroundColor Yellow
        netlify link
    } else {
        Write-Host "Invalid choice. Exiting." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Site is linked" -ForegroundColor Green
}

Write-Host ""

# Environment Variables Check
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Environment Variables Configuration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  IMPORTANT: You must set these environment variables in Netlify:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Required variables:" -ForegroundColor White
Write-Host "  1. VITE_SUPABASE_URL" -ForegroundColor Cyan
Write-Host "  2. VITE_SUPABASE_ANON_KEY" -ForegroundColor Cyan
Write-Host "  3. BPS_API_KEY" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can set them using:" -ForegroundColor White
Write-Host "  netlify env:set VITE_SUPABASE_URL 'your-value'" -ForegroundColor Gray
Write-Host "  netlify env:set VITE_SUPABASE_ANON_KEY 'your-value'" -ForegroundColor Gray
Write-Host "  netlify env:set BPS_API_KEY 'your-value'" -ForegroundColor Gray
Write-Host ""
Write-Host "Or via Netlify Dashboard:" -ForegroundColor White
Write-Host "  Site settings → Environment variables" -ForegroundColor Gray
Write-Host ""

$envCheck = Read-Host "Have you set all required environment variables? (y/n)"
if ($envCheck -ne "y") {
    Write-Host ""
    Write-Host "Please set the environment variables first." -ForegroundColor Yellow
    Write-Host "You can do this now or exit and set them via the dashboard." -ForegroundColor Yellow
    Write-Host ""
    $setNow = Read-Host "Would you like to set them now via CLI? (y/n)"
    
    if ($setNow -eq "y") {
        Write-Host ""
        Write-Host "Setting environment variables..." -ForegroundColor Yellow
        Write-Host ""
        
        $supabaseUrl = Read-Host "Enter VITE_SUPABASE_URL"
        netlify env:set VITE_SUPABASE_URL $supabaseUrl
        
        $supabaseKey = Read-Host "Enter VITE_SUPABASE_ANON_KEY"
        netlify env:set VITE_SUPABASE_ANON_KEY $supabaseKey
        
        $bpsKey = Read-Host "Enter BPS_API_KEY"
        netlify env:set BPS_API_KEY $bpsKey
        
        Write-Host ""
        Write-Host "✅ Environment variables set!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "Exiting. Please set environment variables and run this script again." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""

# Build the project
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Building Project" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Running build..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Build failed! Please fix errors and try again." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Build completed successfully!" -ForegroundColor Green
Write-Host ""

# Deploy
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Deploying to Netlify" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Choose deployment type:" -ForegroundColor Cyan
Write-Host "1. Deploy to production" -ForegroundColor White
Write-Host "2. Deploy as draft (preview)" -ForegroundColor White
Write-Host ""
$deployChoice = Read-Host "Enter your choice (1 or 2)"

if ($deployChoice -eq "1") {
    Write-Host ""
    Write-Host "🚀 Deploying to production..." -ForegroundColor Yellow
    netlify deploy --prod --dir=dist
} elseif ($deployChoice -eq "2") {
    Write-Host ""
    Write-Host "🚀 Deploying as draft..." -ForegroundColor Yellow
    netlify deploy --dir=dist
} else {
    Write-Host "Invalid choice. Exiting." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Test your deployed site" -ForegroundColor White
Write-Host "2. Run security checks (see SECURITY_CHECKLIST.md)" -ForegroundColor White
Write-Host "3. Verify no API keys are exposed in browser DevTools" -ForegroundColor White
Write-Host ""
Write-Host "For more information, see DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
Write-Host ""
