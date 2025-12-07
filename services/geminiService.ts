import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Helper to safely get API Key
const getApiKey = () => {
  try {
    return (typeof process !== 'undefined' && process.env && process.env.API_KEY) || '';
  } catch (e) {
    return '';
  }
};

// Helper to get initialized client
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: getApiKey() });
};

// Helper to encode image file to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Content = base64Data.split(',')[1];
      resolve({
        inlineData: {
          data: base64Content,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Chat with Maps Grounding
 * Uses gemini-2.5-flash with googleMaps tool
 */
export const chatWithTutor = async (history: {role: string, parts: {text: string}[]}[], message: string, userLocation?: {lat: number, lng: number}): Promise<GenerateContentResponse> => {
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';
  
  const tools: any[] = [{ googleMaps: {} }, { googleSearch: {} }];
  let toolConfig: any = undefined;

  if (userLocation) {
    toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: userLocation.lat,
          longitude: userLocation.lng
        }
      }
    };
  }

  const response = await ai.models.generateContent({
    model: modelId,
    contents: [
      ...history,
      { role: 'user', parts: [{ text: message }] }
    ],
    config: {
      tools,
      toolConfig,
      systemInstruction: "You are a helpful university tutor and campus guide. You help students with study questions and finding places on campus/nearby using Google Maps and Google Search.",
    }
  });

  return response;
};

/**
 * Image Editing (Nano Banana)
 * Uses gemini-2.5-flash-image to edit images based on text prompts
 */
export const editImage = async (imageFile: File, prompt: string): Promise<string | null> => {
  try {
    const ai = getAiClient();
    const imagePart = await fileToGenerativePart(imageFile);
    
    // We use generateContent for editing with text + image prompt
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Nano banana / Flash Image
      contents: {
        parts: [
          imagePart,
          { text: prompt }
        ]
      }
    });

    // Check for image in response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

/**
 * Image Generation (Nano Banana Pro)
 * Uses gemini-3-pro-image-preview
 */
export const generateImage = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string | null> => {
  try {
     const ai = getAiClient();
     const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: prompt }]
        },
        config: {
            imageConfig: {
                imageSize: size,
                aspectRatio: "1:1"
            }
        }
     });

     if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            }
        }
     }
     return null;
  } catch (error) {
      console.error("Error generating image:", error);
      throw error;
  }
}

/**
 * Video Generation (Veo)
 * Uses veo-3.1-fast-generate-preview
 */
export const generateVideo = async (imageFile: File, prompt: string): Promise<string | null> => {
    try {
        // Enforce API Key Selection for Paid Model
        const win = window as any;
        if (win.aistudio) {
            const hasKey = await win.aistudio.hasSelectedApiKey();
            if (!hasKey) {
                await win.aistudio.openSelectKey();
            }
        }

        // Re-initialize client to pick up the newly selected key from process.env
        const ai = getAiClient();
        const imagePart = await fileToGenerativePart(imageFile);
        
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt || "Animate this image",
            image: {
                imageBytes: imagePart.inlineData.data,
                mimeType: imagePart.inlineData.mimeType as any
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: '16:9'
            }
        });

        // Polling loop
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (videoUri) {
            return `${videoUri}&key=${getApiKey()}`;
        }
        return null;

    } catch (error: any) {
        console.error("Error generating video:", error);
        // Handle race condition or cancellation
        if (error.message && error.message.includes("Requested entity was not found")) {
             const win = window as any;
             if (win.aistudio) {
                await win.aistudio.openSelectKey();
                // We should probably retry here, but throwing for now allows the UI to handle it.
                throw new Error("API Key session invalid. Please retry to select a key.");
             }
        }
        throw error;
    }
}