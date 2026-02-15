
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { DreamAnalysis } from "../types";

// Always use gemini-3-flash-preview for general text tasks like dream analysis
export const analyzeDream = async (dreamText: string): Promise<DreamAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this dream and turn it into a funny meme and a cinematic video prompt.
    Dream: ${dreamText}
    
    Return a JSON object with:
    1. memePrompt: A descriptive prompt for an AI image generator to create a funny base image for the meme.
    2. memeTopText: Short funny top text for the meme.
    3. memeBottomText: Short funny bottom text for the meme.
    4. videoPrompt: A high-quality cinematic description for a video generation model (Veo) to visualize the surreal atmosphere of the dream.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          memePrompt: { type: Type.STRING },
          memeTopText: { type: Type.STRING },
          memeBottomText: { type: Type.STRING },
          videoPrompt: { type: Type.STRING },
        },
        required: ["memePrompt", "memeTopText", "memeBottomText", "videoPrompt"],
      },
    },
  });

  // Accessing text property directly and trimming for safe JSON parsing
  const jsonStr = response.text?.trim() || '{}';
  return JSON.parse(jsonStr);
};

// gemini-2.5-flash-image is the default model for image generation and editing
export const generateMemeImage = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Create a funny, slightly surreal meme image for: ${prompt}` }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  // Iterating through parts to find the image part, as it might not be the first part
  const candidate = response.candidates?.[0];
  if (candidate?.content?.parts) {
    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("Failed to generate image part");
};

// Veo models require a fresh GoogleGenAI instance right before the call to ensure the latest API key is used
export const generateDreamVideo = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Cinematic, surreal dream visualization: ${prompt}`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    // Re-check operation status every 10 seconds as video generation is a long-running process
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed to return URI");

  // Appending API key to the download URI is required for fetching the MP4 bytes
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!response.ok) throw new Error(`Failed to fetch video: ${response.statusText}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
