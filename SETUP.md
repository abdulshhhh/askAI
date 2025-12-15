# 🚀 Quick Setup (No Credit Card Required!)

## ✅ What You Need (3 minutes)

1. **Google Account** (Gmail - you already have one!)
2. **Google Gemini API Key** (already configured!)
3. **Google OAuth Client** (free, no card needed)

---

## Step 1: Get Google OAuth Credentials (2 minutes)

### 1. Go to Google Cloud Console
**Link:** https://console.cloud.google.com/

### 2. Create New Project
- Click "Select a project" dropdown (top bar)
- Click "NEW PROJECT"
- Project name: `ExplainAI`
- Click "CREATE"
- Wait 10 seconds

### 3. Configure OAuth Consent Screen
- Click hamburger menu (≡) → "APIs & Services" → "OAuth consent screen"
- Choose "External"
- Click "CREATE"

**Fill in the form:**
```
App name: ExplainAI
User support email: abdulkamil2580@gmail.com
Developer contact: abdulkamil2580@gmail.com
```
- Click "SAVE AND CONTINUE"
- Click "SAVE AND CONTINUE" (skip scopes)

**⚠️ IMPORTANT - Add Test User:**
- Click "+ ADD USERS"
- Enter: `abdulkamil2580@gmail.com`
- Click "ADD"
- Click "SAVE AND CONTINUE"
- Click "BACK TO DASHBOARD"

### 4. Create OAuth Client ID
- Click "Credentials" in left sidebar
- Click "+ CREATE CREDENTIALS" → "OAuth client ID"
- Application type: "Web application"
- Name: `ExplainAI Web Client`

**Authorized redirect URIs:**
- Click "+ ADD URI"
- Enter: `http://localhost:3000/api/auth/callback/google`
- Click "CREATE"

### 5. Copy Your Credentials
You'll see a popup with:
- **Client ID**: `12345...apps.googleusercontent.com` ← COPY THIS
- **Client secret**: `GOCSPX-...` ← COPY THIS

---

## Step 2: Enable Google Drive API (30 seconds)

1. Still in Google Cloud Console
2. Click "Enabled APIs & Services" in left sidebar
3. Click "+ ENABLE APIS AND SERVICES" (top)
4. Search for: `Google Drive API`
5. Click on it
6. Click "ENABLE"
7. Wait 5 seconds

---

## Step 3: Configure Environment Variables

1. **Copy the template:**
```powershell
Copy-Item .env.example .env.local
```

2. **Edit `.env.local`:**
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here

GOOGLE_CLIENT_ID=paste-your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=paste-your-client-secret-here

GEMINI_API_KEY=AIzaSyAVNGikCsxK4jc_gz-8ePo4F_ZC3XOx9mI
```

3. **Generate NEXTAUTH_SECRET:**
```powershell
# Run this in PowerShell:
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```
Copy the output and paste it as `NEXTAUTH_SECRET`

---

## Step 4: Install & Run (1 minute)

```powershell
# Install dependencies
npm install

# Start the app
npm run dev
```

**Open:** http://localhost:3000

---

## ✅ Test It Out

1. Click "Sign in with Google"
2. Authorize the app
3. Paste this test article:

```
Quantum computing leverages quantum mechanical phenomena such as 
superposition and entanglement to process information. Unlike classical 
bits that exist in either 0 or 1 states, quantum bits (qubits) can exist 
in multiple states simultaneously through superposition.
```

4. Click "Simplify & Explain"
5. See the simplified result
6. Click "Open in Google Drive" to see your saved files!

---

## 📁 Where Are Files Saved?

**Google Drive Structure:**
```
Google Drive/
└── ExplainAI/
    └── [your-google-id]/
        └── session_2025-12-15T10-30-00/
            ├── original.txt
            └── simplified.txt
```

**Access:** Click "Open in Google Drive →" link after each simplification

---

## 🎯 Complete .env.local Example

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=kj3h2k4jh5k2j34h5k234jh5k234h5jk2

GOOGLE_CLIENT_ID=123456789-abc123xyz.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefg123456

GEMINI_API_KEY=AIzaSyAVNGikCsxK4jc_gz-8ePo4F_ZC3XOx9mI
```

---

## ❌ Troubleshooting

**"Redirect URI mismatch"**
- Make sure you added: `http://localhost:3000/api/auth/callback/google`
- Check there's no extra spaces or trailing slashes

**"Access blocked: This app's request is invalid"**
- Make sure you enabled Google Drive API
- Check OAuth consent screen is configured

**"Failed to save to Google Drive"**
- Sign out and sign in again
- Make sure you clicked "Allow" for Drive access

**Still stuck?**
- Delete `.env.local` and start over
- Make sure all values are copied exactly (no quotes, no spaces)

---

## 🎉 You're Done!

No credit card. No Azure. Just Google + AI magic! 🚀
