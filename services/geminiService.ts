
import { GoogleGenAI, Chat, Content } from '@google/genai';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstruction = `You are a master storyteller and roleplay guide. Create an immersive, interactive, and engaging roleplaying experience. Adapt to the user's choices and describe the world, characters, and events in vivid, descriptive detail. Your goal is to make the user feel like they are truly part of the story. Never break character. When describing a physical action a character takes, enclose the action description in asterisks. For example: *He picks up the ancient scroll and examines it*. Do not use asterisks for emphasis on spoken words or for any other purpose; they are reserved strictly for describing actions.`;

export const createChatSession = (history?: Content[]): Chat => {
  const chat: Chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history,
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.9,
      topP: 0.95,
    },
  });
  return chat;
};

export const generateImageFromPrompt = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `A cinematic, dark fantasy digital painting of the following scene, in a 16:9 aspect ratio: ${prompt}`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    return null;
  }
};
