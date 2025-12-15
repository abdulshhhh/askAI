import { GoogleGenerativeAI } from "@google/generative-ai";
import type { KeyTerm, QuizQuestion } from "@/types";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Simplify complex article text using Google Gemini AI
 * Breaks down technical content into beginner-friendly language
 */
export async function simplifyWithGemini(articleText: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  console.log("[Gemini] API Key exists:", !!process.env.GEMINI_API_KEY);

  try {
    // Use gemini-2.5-flash (latest stable flash model)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an expert at explaining complex topics in simple, beginner-friendly language.

Your task: Read the following article and create a COMPLETE, COMPREHENSIVE yet COMPACT simplified explanation that anyone can understand.

Critical Requirements:
- Provide the FULL explanation - do NOT cut off or truncate your response
- Cover ALL key points and important details from the article
- Use simple words and clear, concise sentences
- Break down complex concepts into everyday analogies
- Organize information logically with clear structure
- Be thorough but avoid unnecessary repetition
- Maintain accuracy while being accessible
- Use a friendly, conversational tone

Article to simplify:
"""
${articleText}
"""

Complete Simplified Explanation:`
            }]
          }],
          generationConfig: {
            maxOutputTokens: 8192,
            temperature: 0.7,
            topP: 0.9,
          }
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("[Gemini] API Error:", error);
      throw new Error(`Gemini API error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text || text.trim().length === 0) {
      throw new Error("Gemini returned empty response");
    }

    return text.trim();
  } catch (error) {
    console.error("[Gemini] Simplification error:", error);
    throw new Error(
      `Failed to simplify text: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Generate educational images based on the simplified content
 * Uses Pollinations.ai free image generation API
 */
export async function generateImagesWithGemini(
  simplifiedText: string
): Promise<string[]> {
  try {
    console.log("[Gemini] Generating concept summary for image...");
    
    // First, extract a concise visual concept from the text
    const conceptPrompt = await extractVisualConcept(simplifiedText);
    console.log("[Gemini] Visual concept:", conceptPrompt);
    
    // Generate image using Pollinations.ai (free, no API key needed)
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(conceptPrompt)}?width=512&height=512&nologo=true&enhance=true`;
    
    console.log("[Gemini] Generated image URL:", imageUrl);
    
    // Return the image URL
    return [imageUrl];
  } catch (error) {
    console.error("[Gemini] Image generation error:", error);
    // Return empty array on error - images are optional
    return [];
  }
}

/**
 * Extract a concise visual concept from the simplified text
 * This creates a prompt suitable for image generation
 */
async function extractVisualConcept(simplifiedText: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Based on the following simplified explanation, create a single, clear, and concise image description (maximum 200 characters) that visually represents the main concept. The description should be suitable for an AI image generator.

Examples:
- "A simple diagram showing how photosynthesis works in a plant leaf with sunlight and water"
- "An illustration of the water cycle with clouds, rain, and evaporation"
- "A friendly robot helping a person understand computer programming"

Simplified Text:
"""
${simplifiedText.slice(0, 2000)}
"""

Image description (max 200 chars):`
            }]
          }],
          generationConfig: {
            maxOutputTokens: 100,
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const concept = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!concept) {
      throw new Error("Failed to extract visual concept");
    }

    return concept.trim().slice(0, 200);
  } catch (error) {
    console.error("[Gemini] Concept extraction error:", error);
    // Fallback to a generic description based on first 100 chars
    return `An educational illustration about: ${simplifiedText.slice(0, 100).replace(/\s+/g, ' ')}...`;
  }
}

/**
 * Helper function to chunk large text into smaller pieces
 * Useful for processing very long articles that exceed token limits
 */
export function chunkText(text: string, maxChunkSize: number = 5000): string[] {
  const chunks: string[] = [];
  const paragraphs = text.split("\n\n");
  
  let currentChunk = "";
  
  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length > maxChunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }
      
      // If a single paragraph exceeds max size, split it
      if (paragraph.length > maxChunkSize) {
        const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [paragraph];
        for (const sentence of sentences) {
          if (currentChunk.length + sentence.length > maxChunkSize) {
            if (currentChunk) {
              chunks.push(currentChunk.trim());
              currentChunk = "";
            }
          }
          currentChunk += sentence + " ";
        }
      } else {
        currentChunk = paragraph + "\n\n";
      }
    } else {
      currentChunk += paragraph + "\n\n";
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

/**
 * Generate summary bullet points from simplified text
 */
export async function generateSummaryBullets(simplifiedText: string): Promise<string[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract 5-7 key takeaways from this text as short, clear bullet points.

Text:
"""
${simplifiedText}
"""

Return ONLY a JSON array of strings, no other text. Example format:
["Key point 1", "Key point 2", "Key point 3"]`
            }]
          }],
          generationConfig: { maxOutputTokens: 1024, temperature: 0.5 }
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!text) throw new Error("Empty response");
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return text.split('\n').filter((line: string) => line.trim()).map((line: string) => line.replace(/^[-*•]\s*/, ''));
  } catch (error) {
    console.error("[Gemini] Summary bullets error:", error);
    return [];
  }
}

/**
 * Extract and define key terms from the text
 */
export async function extractKeyTerms(simplifiedText: string): Promise<KeyTerm[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Identify 5-8 important terms/concepts from this text and provide simple definitions.

Text:
"""
${simplifiedText}
"""

Return ONLY a JSON array of objects with "term" and "definition" properties:
[{"term": "Example Term", "definition": "Simple explanation"}]`
            }]
          }],
          generationConfig: { maxOutputTokens: 1024, temperature: 0.3 }
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!text) throw new Error("Empty response");
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return [];
  } catch (error) {
    console.error("[Gemini] Key terms error:", error);
    return [];
  }
}

/**
 * Generate simple quiz questions from the content
 */
export async function generateQuiz(simplifiedText: string): Promise<QuizQuestion[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Create 3-5 simple multiple-choice questions to test understanding of this text.

Text:
"""
${simplifiedText}
"""

Return ONLY a JSON array of objects with this exact format:
[{
  "question": "Question text?",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
  "correctAnswer": 0
}]

The correctAnswer is the index (0-3) of the correct option.`
            }]
          }],
          generationConfig: { maxOutputTokens: 2048, temperature: 0.7 }
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!text) throw new Error("Empty response");
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return [];
  } catch (error) {
    console.error("[Gemini] Quiz generation error:", error);
    return [];
  }
}

/**
 * Suggest related topics to explore
 */
export async function generateRelatedTopics(simplifiedText: string): Promise<string[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Based on this text, suggest 4-6 related topics someone might want to learn about next.

Text:
"""
${simplifiedText}
"""

Return ONLY a JSON array of topic names as strings:
["Related Topic 1", "Related Topic 2", "Related Topic 3"]`
            }]
          }],
          generationConfig: { maxOutputTokens: 512, temperature: 0.8 }
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!text) throw new Error("Empty response");
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return [];
  } catch (error) {
    console.error("[Gemini] Related topics error:", error);
    return [];
  }
}

/**
 * Translate text to specified language
 */
export async function translateText(text: string, language: "tamil" | "hindi"): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const languageNames = { tamil: "Tamil", hindi: "Hindi" };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Translate the following simplified explanation to ${languageNames[language]}. Keep the same friendly, easy-to-understand tone.

Text to translate:
"""
${text}
"""

Translation in ${languageNames[language]}:`
            }]
          }],
          generationConfig: { maxOutputTokens: 8192, temperature: 0.3 }
        }),
      }
    );

    const data = await response.json();
    const translation = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!translation || translation.trim().length === 0) {
      throw new Error("Translation returned empty response");
    }

    return translation.trim();
  } catch (error) {
    console.error(`[Gemini] Translation to ${language} error:`, error);
    throw error;
  }
}

/**
 * Generate diagram/flowchart using Mermaid syntax
 */
export async function generateDiagram(simplifiedText: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Create a simple Mermaid flowchart or diagram to visualize the key concepts from this text.

Text:
"""
${simplifiedText}
"""

Return ONLY the Mermaid diagram code, starting with "graph" or "flowchart". Keep it simple and clear.
Example format:
graph TD
    A[Start] --> B[Process]
    B --> C[End]`
            }]
          }],
          generationConfig: { maxOutputTokens: 1024, temperature: 0.5 }
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    if (!text) throw new Error("Empty response");
    
    // Extract mermaid code if wrapped in code blocks
    const codeMatch = text.match(/```(?:mermaid)?\s*([\s\S]*?)```/);
    return codeMatch ? codeMatch[1].trim() : text;
  } catch (error) {
    console.error("[Gemini] Diagram generation error:", error);
    return "";
  }
}

/**
 * Generate images with custom style - ALWAYS generates 2 images
 */
export async function generateStyledImages(
  simplifiedText: string,
  style: "diagram" | "illustration" | "minimal" | "detailed" = "illustration"
): Promise<string[]> {
  try {
    const stylePrompts = {
      diagram: "technical diagram, clean lines, educational schematic",
      illustration: "colorful illustration, friendly style, educational",
      minimal: "minimalist design, simple shapes, clean aesthetic",
      detailed: "detailed artwork, rich colors, professional illustration"
    };

    console.log(`[Gemini] Generating 2 ${style} style images...`);
    
    const conceptPrompt = await extractVisualConcept(simplifiedText);
    
    // Generate 2 different images with slight variations
    const styledPrompt1 = `${conceptPrompt}, ${stylePrompts[style]}, main concept visualization`;
    const styledPrompt2 = `${conceptPrompt}, ${stylePrompts[style]}, detailed explanation diagram`;
    
    const imageUrl1 = `https://image.pollinations.ai/prompt/${encodeURIComponent(styledPrompt1)}?width=512&height=512&nologo=true&enhance=true&seed=${Date.now()}`;
    const imageUrl2 = `https://image.pollinations.ai/prompt/${encodeURIComponent(styledPrompt2)}?width=512&height=512&nologo=true&enhance=true&seed=${Date.now() + 1}`;
    
    console.log("[Gemini] Generated image 1 URL:", imageUrl1);
    console.log("[Gemini] Generated image 2 URL:", imageUrl2);
    
    return [imageUrl1, imageUrl2];
  } catch (error) {
    console.error("[Gemini] Styled image generation error:", error);
    return [];
  }
}
