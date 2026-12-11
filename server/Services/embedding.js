
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export async function generateEmbeddings(
  texts,
  taskType = "RETRIEVAL_DOCUMENT"
) {
  const results = [];

  for (const text of texts) {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
      config: {
        taskType,
        outputDimensionality: 1536
      }
    });

    results.push(response.embeddings[0].values);
  }

  return results;
}
