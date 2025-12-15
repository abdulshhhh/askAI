// Quick test to verify Gemini API key
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "AIzaSyAVNGikCsxK4jc_gz-8ePo4F_ZC3XOx9mI";
const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    const text = response.text();
    console.log("Success:", text);
  } catch (error) {
    console.error("Error:", error);
  }
}

test();
