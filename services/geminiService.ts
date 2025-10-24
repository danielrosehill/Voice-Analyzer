
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisData } from '../types';

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    accent: {
      type: Type.STRING,
      description: 'A concise categorization of the speaker\'s accent (e.g., "General American", "British Received Pronunciation", "Australian"). If uncertain, provide the most likely possibility.',
    },
    wordsPerMinute: {
      type: Type.INTEGER,
      description: 'An estimated integer value of the speaker\'s words per minute.',
    },
    phoneticAnalysis: {
      type: Type.STRING,
      description: 'A detailed linguistic and phonetic analysis of the speech. This should be a comprehensive breakdown of pronunciation patterns, intonation, and notable phonetic characteristics. Format the output as Markdown, using headings and bullet points for clarity.',
    },
  },
  required: ['accent', 'wordsPerMinute', 'phoneticAnalysis'],
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        // Fallback for ArrayBuffer
        const arrayBuffer = reader.result as ArrayBuffer;
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        resolve(btoa(binary));
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzeAudio = async (file: File): Promise<AnalysisData> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const audioPart = await fileToGenerativePart(file);

  const prompt = `
    You are an expert linguist and phonetician.
    Analyze the provided audio file of a single speaker.
    Based on the audio, provide the following analysis and return it as a JSON object adhering to the provided schema:
    1.  **Accent Categorization**: Identify the speaker's accent.
    2.  **Words Per Minute**: Estimate their speaking rate.
    3.  **Phonetic Analysis**: Give a detailed breakdown of their speech patterns, pronunciation, and intonation.
    The speaker is likely not a native speaker, so pay attention to common pronunciation errors or influences from other languages if detectable. If not, analyze as a native speaker.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: [{ parts: [audioPart, { text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData: AnalysisData = JSON.parse(jsonText);
    
    // Basic validation
    if (!parsedData.accent || typeof parsedData.wordsPerMinute !== 'number' || !parsedData.phoneticAnalysis) {
        throw new Error("Received malformed data from API.");
    }
      
    return parsedData;

  } catch (e) {
    console.error("Error calling Gemini API:", e);
    throw new Error("Failed to analyze audio. The model may not have been able to process the request. Please try a different audio file.");
  }
};
