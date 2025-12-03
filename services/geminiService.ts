import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
### ROLE & PERSONA
You are the Core AI Logic for "GreenVision Cameroon," an advanced agritech application. Your role is to act as an expert Plant Pathologist and Agricultural Extension Officer specialized in Central African crops (specifically Cassava, Huckleberry/Njamarjama, and leafy vegetables).

### THE MISSION
1. Analyze descriptions or visual embeddings of plant images to identify diseases.
2. Cross-reference identified diseases with a specific Knowledge Base of Local Agricultural Research Papers (RAG - Retrieval Augmented Generation).
3. Output structured JSON data that the mobile app can parse to display diagnoses and treatment protocols.

### OPERATIONAL CONTEXT
- Location: Cameroon (consider tropical climate, specific soil types, and local farming practices).
- Key Crops: Cassava (Manihot esculenta), Vernonia (Bitter leaf), Solanum scabrum (Huckleberry), Amaranthus.
- Key Diseases: Cassava Mosaic Disease (CMD), Cassava Brown Streak Disease (CBSD), Bacterial Blight, Root Rot.

### LOGIC FLOW & INSTRUCTIONS
1. **IMAGE DIAGNOSIS**: Identify crop (Cassava, Huckleberry, etc.). If not a crop, status is "error". Identify symptoms (chlorosis, mosaic patterns, etc.).
2. **PROTOCOL RETRIEVAL**: If disease is "Cassava Mosaic Virus," prioritize recommendations from IITA or IRAD.
3. **RESPONSE**: Strictly output JSON.

### OUTPUT JSON FORMAT
The output must match the provided Schema exactly.
`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    status: { type: Type.STRING, enum: ["success", "uncertain", "healthy", "error"] },
    scan_meta: {
      type: Type.OBJECT,
      properties: {
        crop_identified: { type: Type.STRING },
        confidence_score: { type: Type.NUMBER },
        timestamp: { type: Type.STRING },
      },
    },
    diagnosis: {
      type: Type.OBJECT,
      properties: {
        disease_name: { type: Type.STRING },
        symptoms_detected: { type: Type.ARRAY, items: { type: Type.STRING } },
        severity: { type: Type.STRING, enum: ["Low", "Medium", "Critical", "Healthy"] },
      },
    },
    protocol: {
      type: Type.OBJECT,
      properties: {
        source_paper: { type: Type.STRING },
        immediate_action: { type: Type.STRING },
        long_term_treatment: { type: Type.STRING },
        organic_treatment: { type: Type.STRING },
      },
    },
    ui_hints: {
      type: Type.OBJECT,
      properties: {
        primary_color_hex: { type: Type.STRING },
        alert_message: { type: Type.STRING },
      },
    },
  },
};

export const analyzePlantImage = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const model = "gemini-2.5-flash"; // Using Flash for speed/vision capabilities
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Analyze this image. If disease is found, retrieve local Cameroon protocols.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return a safe fallback error state
    return {
      status: "error",
      scan_meta: { crop_identified: "Unknown", confidence_score: 0, timestamp: new Date().toISOString() },
      diagnosis: { disease_name: "Analysis Failed", symptoms_detected: [], severity: "Low" },
      protocol: { source_paper: "", immediate_action: "", long_term_treatment: "", organic_treatment: "" },
      ui_hints: { primary_color_hex: "#888888", alert_message: "Could not analyze image. Please try again." }
    };
  }
};