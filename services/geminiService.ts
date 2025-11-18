import { GoogleGenAI, Type } from "@google/genai";
import { IIMEAnalysis } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const analyzeFrame = async (base64Image: string): Promise<IIMEAnalysis> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: `Analyze this candidate video frame for the ClearviewAI Interview Platform. 
            
            Assess:
            1. Confidence (0-100): Posture, direct eye contact, facial muscle tone.
            2. Stress (0-100): Lip biting, touching face, shifting gaze.
            3. Hesitation (0-100): Searching for answers visually.
            4. Integrity: Is there a secondary screen? Are they reading a script?
            5. Gaze: Precise direction.
            
            Return valid JSON matching the schema.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suspicionScore: { type: Type.NUMBER, description: "0-100 Cheating Probability" },
            stressLevel: { type: Type.NUMBER, description: "0-100 Visual Stress" },
            confidenceScore: { type: Type.NUMBER, description: "0-100 Visual Confidence" },
            hesitationScore: { type: Type.NUMBER, description: "0-100 Visual Hesitation" },
            gazeDirection: { type: Type.STRING, enum: ["center", "off-screen-left", "off-screen-right", "down", "up", "unknown"] },
            behavioralFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            aiLikenessScore: { type: Type.NUMBER, description: "0-100 Probability of reading AI-generated text" },
            notes: { type: Type.STRING, description: "Short professional observation" }
          },
          required: ["suspicionScore", "stressLevel", "confidenceScore", "hesitationScore", "gazeDirection", "behavioralFlags", "notes", "aiLikenessScore"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      return {
        ...result,
        timestamp: Date.now()
      };
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("ClearviewAI Analysis Error:", error);
    // Return neutral fallback
    return {
      timestamp: Date.now(),
      suspicionScore: 0,
      stressLevel: 10,
      confidenceScore: 80,
      hesitationScore: 0,
      gazeDirection: 'center',
      behavioralFlags: [],
      aiLikenessScore: 0,
      notes: "Calibrating ClearviewAI vision model..."
    };
  }
};