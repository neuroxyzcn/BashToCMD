
import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResult } from "../types";

export const translateBashToCmd = async (bashCommand: string): Promise<TranslationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate this Linux Bash command to Windows CMD and PowerShell: "${bashCommand}"`,
    config: {
      systemInstruction: "You are a world-class systems administrator and shell expert. Your task is to translate Linux Bash commands into their most accurate Windows CMD and PowerShell equivalents. If a direct CMD equivalent doesn't exist, provide a workaround or the closest possible command. Always explain the flags and logic used.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bash: { type: Type.STRING },
          cmd: { type: Type.STRING },
          powershell: { type: Type.STRING },
          explanation: { type: Type.STRING },
          caveats: { type: Type.STRING }
        },
        required: ["bash", "cmd", "powershell", "explanation"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as TranslationResult;
};
