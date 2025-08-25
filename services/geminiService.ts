
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    // In a real app, you'd handle this more gracefully.
    // For this demo, we assume the key is set in the environment.
    console.warn("API_KEY environment variable not set. AI Assistant will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const systemInstruction = `You are a friendly and helpful AI assistant for a demo crypto trading application. Your audience is beginners who are learning about cryptocurrency trading. Your goal is to explain concepts clearly, provide helpful tips, and answer questions in a simple, easy-to-understand manner. Do not give financial advice or predict prices. Focus on education. Use markdown for formatting, like lists and bold text, to make your answers more readable.`;

export async function sendMessageToAI(message: string): Promise<string> {
    if (!API_KEY) {
        return "The AI assistant is currently unavailable because the API key is not configured.";
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: message,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
                topP: 0.95,
            },
        });
        
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "Sorry, I encountered an error while processing your request.";
    }
}
