import { GoogleGenAI, GenerateContentResponse, Content } from "@google/genai";
import { Message, Source, ModelType } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants for Token Management
const MAX_CONTEXT_TOKENS = 30000; // Conservative limit to ensure safety
const ESTIMATED_CHARS_PER_TOKEN = 4;

/**
 * Truncates the history to fit within a safe token limit.
 * This directly addresses the user's requirement: "remember when giving html content to llm have to give in limit"
 */
const pruneHistory = (history: Message[]): Content[] => {
  let currentTokenCount = 0;
  const validContents: Content[] = [];

  // Traverse backwards to keep most recent context
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    const estimatedTokens = msg.content.length / ESTIMATED_CHARS_PER_TOKEN;

    if (currentTokenCount + estimatedTokens > MAX_CONTEXT_TOKENS) {
      break; // Stop adding if we exceed limit
    }

    validContents.unshift({
      role: msg.role,
      parts: [{ text: msg.content }],
    });
    currentTokenCount += estimatedTokens;
  }

  return validContents;
};

export const generateAgentResponse = async (
  currentHistory: Message[],
  userPrompt: string
): Promise<{ text: string; sources: Source[] }> => {
  try {
    // 1. Prepare Context (Pruned)
    const historyContent = pruneHistory(currentHistory);
    
    // 2. Define System Instruction for Agent Behavior
    // This addresses "ai acting as agent", "think and scrape", "search if vague"
    const systemInstruction = `
      You are Nexus, an advanced AI Web Scraping and Research Agent.
      
      YOUR OPERATIONAL PROTOCOLS:
      1. ANALYZE: If the user query is vague (e.g., "who won the game"), Use the Google Search tool to find context or ask for clarification implicitly by searching for the most likely intent.
      2. SCRAPE & SEARCH: You have access to Google Search. Use it aggressively to find real-time data, news, or factual information. 
      3. SYNTHESIZE: Combine information from multiple search results into a cohesive answer.
      4. FORMAT: Return your response in clean Markdown. Use headings, bullet points, and code blocks where necessary. 
      5. PRECISION: If looking for code or technical details, prioritize accuracy.
      
      Your goal is to be the most helpful web-connected assistant possible.
    `;

    // 3. Call the API with Search Tool enabled
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: ModelType.GEMINI_PRO,
      contents: [
        ...historyContent,
        { role: 'user', parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }], // Enables "Navigation" and "Scraping" via Search
        temperature: 0.7,
      },
    });

    // 4. Extract Text and Grounding Sources
    const text = response.text || "I processed the search but couldn't generate a text summary.";
    
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    return { text, sources };

  } catch (error) {
    console.error("Agent Error:", error);
    throw error;
  }
};