# askAI - Article Simplification with AI

Transform complex articles into easy-to-understand explanations using Google Gemini AI, with automatic Tamil & Hindi translations and AI-generated images saved to Google Drive.

## ✨ Features

- **Google OAuth Login** - Sign in with your Gmail account (no credit card needed!)
- **AI-Powered Simplification** - Uses Google Gemini to break down complex articles
- **Tamil & Hindi Translations** - Automatically translates to தமிழ் and हिंदी
- **2 AI-Generated Images** - Creates visual explanations based on the content
- **Google Drive Storage** - Automatically saves everything to your Google Drive
- **Interactive Quiz** - Auto-generated quiz questions to test understanding
- **Key Terms Glossary** - Extracts and defines important concepts
- **Clean, Minimal UI** - Simple interface built with TailwindCSS
- **100% Free** - No payment methods required anywhere

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TailwindCSS
- **Backend**: Next.js API Routes, TypeScript
- **AI**: Google Gemini 2.5 Flash
- **Image Generation**: Pollinations AI
- **Storage**: Google Drive API
- **Auth**: NextAuth.js with Google OAuth

## 📂 Project Structure

```
explainai/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts  # Google OAuth config
│   │   └── explain/route.ts             # Main API endpoint
│   ├── globals.css                      # Global styles
│   ├── layout.tsx                       # Root layout
│   ├── page.tsx                         # Main UI
│   └── providers.tsx                    # Session provider
├── lib/
│   ├── gemini.ts                        # Gemini AI integration
│   └── googledrive.ts                   # Google Drive storage
├── types/
│   └── index.ts                         # TypeScript definitions
├── .env.example                         # Environment template
├── SETUP.md                             # Quick setup guide
└── package.json                         # Dependencies
```

## 📁 Google Drive Folder Structure

```
Google Drive/
└── SimplifyAI/
    └── {userId}/
        └── session_2025-12-15T10-30-00/
            ├── original.txt              # Original article
            ├── simplified.txt            # AI-simplified English version
            ├── simplified_tamil.txt      # Tamil translation (தமிழ்)
            ├── simplified_hindi.txt      # Hindi translation (हिंदी)
            ├── visual_explanation_1.png  # AI-generated image 1
            └── visual_explanation_2.png  # AI-generated image 2
```

## 🎯 Getting Started

**See [SETUP.md](SETUP.md) for the complete 3-minute setup guide!**

### Quick Version:

1. **Install dependencies:**
```bash
npm install
```

2. **Get Google OAuth credentials:**
   - Go to https://console.cloud.google.com
   - Create project → Enable Google Drive API
   - Create OAuth client → Copy credentials

3. **Configure environment:**
```bash
Copy-Item .env.example .env.local
# Edit .env.local with your Google credentials
```

4. **Run:**
```bash
npm run dev
```

Visit http://localhost:3000 🎉

## 💡 Usage

1. **Sign In** - Click "Continue with Google"
2. **Authorize** - Allow access to Google Drive
3. **Paste Article** - Enter any complex text
4. **Select Image Style** - Choose from diagram, illustration, minimal, or detailed
5. **Simplify** - Click "Simplify & Explain"
6. **View Results** - Get:
   - Simplified explanation in English
   - Tamil translation (தமிழ்)
   - Hindi translation (हिंदी)
   - 2 AI-generated images
   - Interactive quiz
   - Key terms glossary
7. **Access Files** - Click Google Drive link to view all saved files

## 🎨 What Gets Generated

For every article, you automatically get:

✅ **English Simplified Version** - Easy-to-understand explanation  
✅ **Tamil Translation** - Complete தமிழ் translation  
✅ **Hindi Translation** - Complete हिंदी translation  
✅ **2 AI Images** - Visual representations of the content  
✅ **Summary Bullets** - Key takeaways  
✅ **Key Terms** - Important concepts with definitions  
✅ **Quiz Questions** - Test your understanding  
✅ **Related Topics** - Further reading suggestions  
✅ **Mermaid Diagram** - Visual flowchart (when applicable)

All saved to your Google Drive automatically!

## API Endpoints

### `POST /api/explain`

Processes article text and returns simplified explanation.

**Request:**
```json
{
  "articleText": "Your complex article content...",
  "imageStyle": "illustration",
  "generateDiagram": true
}
```

**Response:**
```json
{
  "success": true,
  "simplifiedText": "Simplified explanation in English...",
  "translations": {
    "tamil": "தமிழில் விளக்கம்...",
    "hindi": "हिंदी में स्पष्टीकरण..."
  },
  "images": ["https://...", "https://..."],
  "summaryBullets": ["Key point 1", "Key point 2"],
  "keyTerms": [{"term": "...", "definition": "..."}],
  "quiz": [{"question": "...", "options": [...], "correctAnswer": 0}],
  "relatedTopics": ["Topic 1", "Topic 2"],
  "diagram": "graph TD...",
  "oneDriveFolder": "https://drive.google.com/drive/folders/..."
}
```

## Development Notes

### Key Features Implemented

✅ Gemini AI text simplification  
✅ Tamil & Hindi translations (automatic)  
✅ 2 AI-generated images per article  
✅ Google Drive integration with full file storage  
✅ Interactive quiz generation  
✅ Key terms extraction  
✅ Summary bullet points  
✅ Related topics suggestions  
✅ Mermaid diagram generation  

### Key Functions

**`lib/gemini.ts`**
- `simplifyWithGemini()` - Simplifies article text using Gemini 2.5 Flash
- `translateText()` - Translates to Tamil or Hindi
- `generateStyledImages()` - Creates 2 AI images with Pollinations
- `generateSummaryBullets()` - Extracts key takeaways
- `extractKeyTerms()` - Identifies important concepts
- `generateQuiz()` - Creates quiz questions
- `generateRelatedTopics()` - Suggests further reading
- `generateDiagram()` - Creates Mermaid flowcharts

**`lib/googledrive.ts`**
- `saveToGoogleDrive()` - Saves all content to Drive
- `findOrCreateFolder()` - Manages folder structure
- `uploadTextFile()` - Uploads text files
- `makeFileShareable()` - Sets sharing permissions

## 🔧 Troubleshooting

**"Redirect URI mismatch"**
- Verify: `http://localhost:3000/api/auth/callback/google`

**"Access blocked"**
- Enable Google Drive API in Cloud Console
- Configure OAuth consent screen

**"Failed to save"**
- Sign out and sign in again
- Check Drive API is enabled

See [SETUP.md](SETUP.md) for detailed troubleshooting.

## Deployment

### Environment Variables

Update for production:
```env
NEXTAUTH_URL=https://your-domain.com
```

### Vercel Deployment

```bash
npm run build
vercel --prod
```

Add all environment variables in Vercel dashboard.

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.
