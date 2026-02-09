
import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const generateHeadshot = async (imageB64: string, prompt: string): Promise<string> => {
  const ai = getAIClient();
  const model = 'gemini-2.5-flash-image';
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/png',
            data: imageB64.split(',')[1] || imageB64,
          },
        },
        {
          text: `Using this person's face as the primary subject, create a new professional headshot. Style: ${prompt}. Ensure the person's likeness is preserved while transforming the clothing and background to match the professional style.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from AI");
};

export const editHeadshot = async (imageB64: string, editPrompt: string): Promise<string> => {
  const ai = getAIClient();
  const model = 'gemini-2.5-flash-image';

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/png',
            data: imageB64.split(',')[1] || imageB64,
          },
        },
        {
          text: `Apply the following edit to this headshot: ${editPrompt}. Maintain the professional quality and subject likeness.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data returned from AI");
};
