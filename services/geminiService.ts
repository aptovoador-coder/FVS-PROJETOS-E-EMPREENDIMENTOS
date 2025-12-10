import { GoogleGenAI, Schema, Type } from "@google/genai";
import { ProjectType } from "../types";

// Helper to ensure API Key is ready
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

// 1. Prompt Engineering Service (The "QI 350" Brain)
export const enhancePrompt = async (type: ProjectType, userInput: string): Promise<string> => {
  const ai = getAI();
  const baseInstructions = `
    Você é um motor de engenharia arquitetônica nível QI 350.
    Sua tarefa é reescrever a entrada do usuário em um prompt de geração de imagem/vídeo ultra técnico e detalhado em Inglês (para melhor compatibilidade com modelos de imagem).
    
    Inclua:
    - Materiais específicos (ex: concreto aparente, madeira de lei, vidro temperado).
    - Normas técnicas de iluminação (ex: Golden Hour, HDRI, Ray Tracing).
    - Estilo de câmera (ex: 35mm, wide angle, isometric).
    - Palavras-chave de qualidade (ex: 8k, photorealistic, unreal engine 5 render).
    
    Tipo de Projeto: ${type}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${baseInstructions}\n\nEntrada do Usuário: ${userInput}\n\nPrompt Final (apenas o texto do prompt, sem introduções):`,
    });
    return response.text || userInput;
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    return userInput; // Fallback to raw input
  }
};

// 2. Image Generation Service
export const generateArchitecturalImage = async (prompt: string): Promise<string> => {
  const ai = getAI();
  try {
    // Using gemini-3-pro-image-preview for high fidelity architectural renders
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

// 3. Video Generation Service (Veo)
export const generateArchitecturalVideo = async (prompt: string, referenceImageBase64?: string): Promise<string> => {
  // Use helper to ensure key exists
  const ai = getAI();
  
  try {
    const options: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cinematic architectural tour: ${prompt}`,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    };

    // If a reference image is provided, use Image-to-Video mode
    if (referenceImageBase64) {
      // Strip the data URL prefix if present
      const base64Data = referenceImageBase64.replace(/^data:image\/\w+;base64,/, "");
      
      options.image = {
        imageBytes: base64Data,
        mimeType: 'image/png' // Assuming PNG from the generation service
      };
    }

    let operation = await ai.models.generateVideos(options);

    // Polling mechanism
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Veo status:", operation.metadata);
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("No video URI returned");

    // The URI needs the API key appended to be accessible
    return `${videoUri}&key=${process.env.API_KEY}`;
  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
};

// 4. Check for Paid Key (Required for Veo)
export const checkAndRequestApiKey = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      const success = await (window as any).aistudio.openSelectKey();
      return success;
    }
    return true;
  }
  // If not running in an environment with the aistudio helper, we rely on env var
  return !!process.env.API_KEY;
};