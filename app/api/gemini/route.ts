import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize the SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, userInput, currentPoints, currentQueue } = body;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured. Falling back to local smart rules." },
        { status: 500 }
      );
    }

    if (action === "classify") {
      // Classify waste item input by user
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the waste item described as: "${userInput}". Identify the plastic resin type (such as PET 1, HDPE 2, LDPE 4, PP 5, PS 6, or OTHER 7) and suggest how it should be clean/sorted for EcoTrack Ghana. Be brief and highly encouraging. Respond in valid JSON format only, matching this structure:
        {
          "itemName": "string",
          "resinCode": number (1 to 7),
          "resinLabel": "string (e.g. PET, HDPE)",
          "recyclable": boolean,
          "pointsReward": number (e.g. 10 to 50),
          "sortingGuide": "string (one clear step on rinsing, capping, crushing)"
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itemName: { type: Type.STRING },
              resinCode: { type: Type.INTEGER },
              resinLabel: { type: Type.STRING },
              recyclable: { type: Type.BOOLEAN },
              pointsReward: { type: Type.INTEGER },
              sortingGuide: { type: Type.STRING },
            },
            required: ["itemName", "resinCode", "resinLabel", "recyclable", "pointsReward", "sortingGuide"],
          },
        },
      });

      const responseText = response.text || "{}";
      return NextResponse.json(JSON.parse(responseText));
    }

    if (action === "quiz") {
      // Generate a dynamic, engaging educational waste sorting multiple-choice quiz question
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create a single multiple choice question for a recycling sorting training school. The setting is urban Ghana (Tamale). Focus on plastic codes (PET 1, HDPE 2, etc.), sorting clean/dirty waste, or local pollution impacts. Provide 4 options, designate the correct index (0-3), and provide an educational explanation. Respond in valid JSON matching this structure:
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctIndex": number,
          "explanation": "string"
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ["question", "options", "correctIndex", "explanation"],
          },
        },
      });

      const responseText = response.text || "{}";
      return NextResponse.json(JSON.parse(responseText));
    }

    if (action === "route-assistant") {
      // Generate a smart route advice message based on simulated pickup locations
      const locationsStr = currentQueue && Array.isArray(currentQueue)
        ? currentQueue.map((q: any) => `${q.address} (${q.plasticType}, ${q.estimatedWeight}kg)`).join(", ")
        : "Tamale Central, Nyohini, Lamashegu";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are the EcoTrack Ghana Logistics Assistant. Analyze these pickup addresses in Tamale: ${locationsStr}. Give a short, energetic 2-3 sentence recommendation for our tricycle collector on which sequence or path is most optimal and why (e.g. start at furthest or nearest, tip on avoiding standard traffic areas in Nyohini/Central market). Do not use placeholders.`,
      });

      return NextResponse.json({ advice: response.text });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Gemini Route Error:", error);
    return NextResponse.json(
      { error: "Error contacting Gemini AI", details: error.message },
      { status: 500 }
    );
  }
}
