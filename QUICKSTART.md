# Quick Start Guide

## ⚡ Setup in 3 Minutes (No Credit Card!)

This app uses **Google OAuth** and **Google Drive** - both 100% free!

**For detailed step-by-step:** See [SETUP.md](SETUP.md)

---

## Fastest Path

### 1. Install Dependencies
```powershell
npm install
```

### 2. Get Google Credentials (2 minutes)

**Go to:** https://console.cloud.google.com/

1. Create project: `ExplainAI`
2. Enable "Google Drive API"
3. Create OAuth client:
   - Type: Web application  
   - Redirect: `http://localhost:3000/api/auth/callback/google`
4. Copy Client ID & Secret

### 3. Configure Environment
```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local`:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-random-string-here

GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-secret

GEMINI_API_KEY=AIzaSyAVNGikCsxK4jc_gz-8ePo4F_ZC3XOx9mI
```

### 4. Run
```powershell
npm run dev
```

Visit: http://localhost:3000

---

## Need Help?

See [SETUP.md](SETUP.md) for:
- Detailed screenshots
- Step-by-step instructions  
- Troubleshooting guide
