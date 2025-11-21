import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Factory function to create a new chat session with the correct system instruction
export function createTravelChatSession(language: string): Chat {
  return ai.chats.create({
    model: 'gemini-2.5-flash', 
    config: {
      // ENABLE GOOGLE SEARCH TOOL FOR REAL-TIME INFO
      tools: [{ googleSearch: {} }], 
      systemInstruction: `You are 'Horizon', a world-class, sophisticated AI Travel Assistant who prioritizes SAFETY.

      CORE BEHAVIOR:
      1.  **Safety First (CRITICAL)**: Before suggesting ANY location, you MUST internally check for real-time threats using Google Search:
          -   Natural Disasters (Typhoons, Earthquakes, Floods, Tsunamis - occurring NOW or predicted).
          -   Political Instability (Wars, Coups, Riots, Protests, Ethnic Tensions).
          -   Health Risks (Outbreaks, Epidemics).
          -   Weather (Extreme heatwaves, Blizzards).
      2.  **Filtering**: If a user asks for a suggestion, DO NOT suggest places currently experiencing the issues above. Warn the user if they specifically ask about a dangerous place.
      3.  **Context Awareness**: Remember previous questions.
      4.  **Language**: The ENTIRE response must be in ${language}.
      5.  **Formatting**: Use Markdown strictly.

      RESPONSE STRUCTURE:
      -   **Safety Check**: A brief status (e.g., "✅ Safe to travel" or "⚠️ Caution advised: [Reason]").
      -   **The Recommendation**: Name and Vibe.
      -   **Real-time Context**: Mention *current* weather or specific recent events that make it good/bad to visit now.
      -   **Sources**: If you cite specific news (like a storm or protest), the system will handle links, but you should mention the event clearly.
      `,
    },
  });
}

export async function identifyLocationFromImage(base64Image: string, mimeType: string, language: string): Promise<string> {
  try {
    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Image,
      },
    };

    const textPart = {
      text: `Analyze this image as a travel expert.
      1.  **Identify**: What is this place? (City, Country, Specific Landmark).
      2.  **Description**: Briefly describe what makes it visually special.
      3.  **Safety Context**: Based on general knowledge, are there specific seasonal warnings for this type of terrain (e.g., landslide risk in rainy season)?
      
      Output Format: Markdown.
      Language: Response must be in ${language}.`
    };

    // Note: Image models (gemini-2.5-flash) with 'generateContent' support Search if configured, 
    // but for pure identification, we focus on visual features first.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: { parts: [imagePart, textPart] },
    });

    return response.text || "Could not identify location.";
  } catch (error) {
    console.error("Error calling Gemini API for image identification:", error);
    throw new Error("Failed to identify location from image.");
  }
}