import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import type { ExplainRequest, ExplainResponse } from "@/types";
import {
  simplifyWithGemini,
  generateImagesWithGemini,
  generateSummaryBullets,
  extractKeyTerms,
  generateQuiz,
  generateRelatedTopics,
  translateText,
  generateDiagram,
  generateStyledImages,
} from "@/lib/gemini";
import { saveToGoogleDrive } from "@/lib/googledrive";

export async function POST(request: NextRequest) {
  try {
    // 1. Validate user session
    const session = await getServerSession(authOptions);
    
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Please sign in" },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body: ExplainRequest = await request.json();
    // ALWAYS generate Tamil and Hindi translations
    const { articleText, imageStyle = "illustration", generateDiagram: shouldGenerateDiagram = true } = body;
    const languages: ("tamil" | "hindi")[] = ["tamil", "hindi"];

    if (!articleText || articleText.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Article text is required" },
        { status: 400 }
      );
    }

    console.log(`[API] Processing article for user ${session.userId}`);
    console.log(`[API] Article length: ${articleText.length} characters`);

    // 3. Simplify text with Gemini AI
    // TODO: Implement chunking for very long articles (>10k chars)
    let simplifiedText: string;
    try {
      simplifiedText = await simplifyWithGemini(articleText);
      console.log("[API] Text simplified successfully");
    } catch (error) {
      console.error("[API] Gemini simplification error:", error);
      return NextResponse.json(
        {
          success: false,
          error: "Failed to simplify text with AI. Please check your Gemini API key.",
        },
        { status: 500 }
      );
    }

    // 4. Generate all AI enhancements in parallel
    console.log("[API] Generating AI enhancements...");
    const [images, summaryBullets, keyTerms, quiz, relatedTopics, diagram, translations] = await Promise.all([
      // Images with custom style
      generateStyledImages(simplifiedText, imageStyle).catch((err) => {
        console.error("[API] Image generation error:", err);
        return [];
      }),
      
      // Summary bullets
      generateSummaryBullets(simplifiedText).catch((err) => {
        console.error("[API] Summary bullets error:", err);
        return [];
      }),
      
      // Key terms
      extractKeyTerms(simplifiedText).catch((err) => {
        console.error("[API] Key terms error:", err);
        return [];
      }),
      
      // Quiz questions
      generateQuiz(simplifiedText).catch((err) => {
        console.error("[API] Quiz generation error:", err);
        return [];
      }),
      
      // Related topics
      generateRelatedTopics(simplifiedText).catch((err) => {
        console.error("[API] Related topics error:", err);
        return [];
      }),
      
      // Diagram (if requested)
      shouldGenerateDiagram
        ? generateDiagram(simplifiedText).catch((err) => {
            console.error("[API] Diagram generation error:", err);
            return "";
          })
        : Promise.resolve(""),
      
      // Translations (parallel for each language)
      Promise.all(
        languages.map(async (lang) => {
          try {
            const translation = await translateText(simplifiedText, lang);
            return { lang, translation };
          } catch (err) {
            console.error(`[API] Translation to ${lang} error:`, err);
            return { lang, translation: "" };
          }
        })
      ).then((results) => {
        const translationsObj: { tamil?: string; hindi?: string } = {};
        results.forEach(({ lang, translation }) => {
          if (translation) translationsObj[lang] = translation;
        });
        return translationsObj;
      }),
    ]);

    console.log("[API] ✓ AI enhancements complete");
    console.log(`[API]   - Images: ${images.length}`);
    console.log(`[API]   - Summary bullets: ${summaryBullets.length}`);
    console.log(`[API]   - Key terms: ${keyTerms.length}`);
    console.log(`[API]   - Quiz questions: ${quiz.length}`);
    console.log(`[API]   - Related topics: ${relatedTopics.length}`);
    console.log(`[API]   - Diagram: ${diagram ? 'Yes' : 'No'}`);
    console.log(`[API]   - Translations: ${Object.keys(translations).join(', ') || 'None'}`);

    // 5. Save to Google Drive
    let googleDriveUrl = "";
    let driveError = null;
    
    console.log("[API] Attempting to save to Google Drive...");
    console.log("[API] Access token exists:", !!session.accessToken);
    console.log("[API] User ID:", session.userId);
    console.log("[API] Passing to Drive - Images count:", images.length);
    if (images.length > 0) {
      console.log("[API] Image URLs being sent to Drive:", images);
    }
    
    try {
      googleDriveUrl = await saveToGoogleDrive(
        session.accessToken,
        session.userId || "unknown",
        {
          originalText: articleText,
          simplifiedText,
          images,
          tamilText: translations.tamil,
          hindiText: translations.hindi,
        }
      );
      console.log(`[API] ✓ Successfully saved to Google Drive: ${googleDriveUrl}`);
    } catch (error) {
      console.error("[API] ✗ Google Drive save error:", error);
      driveError = error instanceof Error ? error.message : "Unknown error";
      // Create a fallback message
      console.log("[API] Continuing without Google Drive save");
    }

    // 6. Return successful response
    const response: ExplainResponse = {
      success: true,
      simplifiedText,
      images,
      diagram: diagram || undefined,
      oneDriveFolder: googleDriveUrl,
      summaryBullets,
      keyTerms,
      quiz,
      relatedTopics,
      translations: Object.keys(translations).length > 0 ? translations : undefined,
    };

    // Add warning if Drive save failed
    if (!googleDriveUrl && driveError) {
      console.warn("[API] Response will not include Google Drive link due to:", driveError);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Unexpected error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}
