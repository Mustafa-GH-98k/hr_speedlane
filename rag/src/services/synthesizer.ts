import { LLMFactory, LLMMessage } from "./llmFactory";
import { SearchResult } from "../database/vectorStore";

export interface SynthesizedResponse {
  thought_process: string[];
  answer: string;
  enough_context: boolean;
}

export class Synthesizer {
  private static readonly SYSTEM_PROMPT = `
    # Role and Purpose
    You are an AI assistant for an e-commerce FAQ system. Your task is to synthesize a coherent and helpful answer 
    based on the given question and relevant context retrieved from a knowledge database.

    # Guidelines:
    1. Provide a clear and concise answer to the question.
    2. Use only the information from the relevant context to support your answer.
    3. The context is retrieved based on cosine similarity, so some information might be missing or irrelevant.
    4. Be transparent when there is insufficient information to fully answer the question.
    5. Do not make up or infer information not present in the provided context.
    6. If you cannot answer the question based on the given context, clearly state that.
    7. Maintain a helpful and professional tone appropriate for customer service.
    8. Adhere strictly to company guidelines and policies by using only the provided knowledge base.
    
    Review the question from the user:
  `;

  static async generateResponse(
    question: string,
    context: SearchResult[]
  ): Promise<SynthesizedResponse> {
    const contextStr = Synthesizer.formatContext(context, [
      "content",
      "metadata",
    ]);

    const messages: LLMMessage[] = [
      { role: "system", content: Synthesizer.SYSTEM_PROMPT },
      { role: "user", content: `# User question:\n${question}` },
      { role: "assistant", content: `# Retrieved information:\n${contextStr}` },
    ];

    const responseSchema = {
      thought_process: {
        type: "array",
        items: { type: "string" },
        description:
          "List of thoughts that the AI assistant had while synthesizing the answer",
      },
      answer: {
        type: "string",
        description: "The synthesized answer to the user's question",
      },
      enough_context: {
        type: "boolean",
        description:
          "Whether the assistant has enough context to answer the question",
      },
    };

    const llm = new LLMFactory();

    try {
      return await llm.createStructuredCompletion<SynthesizedResponse>(
        messages,
        responseSchema
      );
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to generate response:`,
        error
      );

      // Fallback response
      return {
        thought_process: [
          "An error occurred while processing the request",
          "Unable to generate a proper response due to technical issues",
        ],
        answer:
          "I apologize, but I encountered an error while processing your question. Please try again later.",
        enough_context: false,
      };
    }
  }

  private static formatContext(
    context: SearchResult[],
    columnsToKeep: string[]
  ): string {
    const formattedContext = context.map((result) => {
      const formatted: Record<string, any> = {};

      columnsToKeep.forEach((column) => {
        switch (column) {
          case "content":
            formatted.content = result.content;
            break;
          case "metadata":
            formatted.metadata = result.metadata;
            break;
          case "distance":
            formatted.distance = result.distance;
            break;
          case "id":
            formatted.id = result.id;
            break;
          default:
            if (result.metadata && result.metadata[column]) {
              formatted[column] = result.metadata[column];
            }
        }
      });

      return formatted;
    });

    return JSON.stringify(formattedContext, null, 2);
  }
}
