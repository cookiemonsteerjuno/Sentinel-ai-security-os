
import { GoogleGenAI, GenerateContentResponse, Modality, Type } from '@google/genai';
import { 
  MODEL_CHAT_BASIC, 
  MODEL_CHAT_ADVANCED, 
  MODEL_IMAGE, 
  MODEL_TTS, 
  MODEL_AUDIO_TRANSCRIPTION,
  SYSTEM_INSTRUCTION_SECURITY 
} from '../constants';
import { convertBlobToBase64, base64ToUint8Array } from '../utils/audioUtils';

const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateChatResponse(
  prompt: string, 
  history: { role: string; parts: { text: string }[] }[],
  useThinking: boolean
): Promise<string> {
  const ai = getAi();
  const model = useThinking ? MODEL_CHAT_ADVANCED : MODEL_CHAT_BASIC;
  
  const config: any = {
    systemInstruction: SYSTEM_INSTRUCTION_SECURITY,
  };

  if (useThinking) {
    config.thinkingConfig = { thinkingBudget: 32768 };
  }

  const chat = ai.chats.create({
    model,
    config,
    history: history.map(h => ({ role: h.role, parts: h.parts })),
  });

  const result = await chat.sendMessage({ message: prompt });
  return result.text || "No response generated.";
}

export async function generateAutomationPlan(userGoal: string): Promise<{ commands: string[], reasoning: string }> {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: MODEL_CHAT_BASIC,
    contents: `User Goal: ${userGoal}\nGenerate system commands for isolation.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION_SECURITY + "\n\nCRITICAL: Respond ONLY in JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          commands: { type: Type.ARRAY, items: { type: Type.STRING } },
          reasoning: { type: Type.STRING }
        },
        required: ["commands", "reasoning"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    throw new Error("Failed to parse automation plan.");
  }
}

export async function generateImage(prompt: string, aspectRatio: string): Promise<string> {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: MODEL_IMAGE,
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: "1K"
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const ai = getAi();
  const base64Data = await convertBlobToBase64(audioBlob);
  const response = await ai.models.generateContent({
    model: MODEL_AUDIO_TRANSCRIPTION,
    contents: {
      parts: [
        { inlineData: { mimeType: audioBlob.type, data: base64Data } },
        { text: "Transcribe verbatim." }
      ]
    }
  });
  return response.text || "Transcription failed.";
}

export async function generateSpeech(text: string, voiceName: string): Promise<Uint8Array> {
  const ai = getAi();
  const response = await ai.models.generateContent({
    model: MODEL_TTS,
    contents: { parts: [{ text }] },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName } }
      }
    }
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated");
  return base64ToUint8Array(base64Audio);
}
