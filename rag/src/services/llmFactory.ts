import OpenAI from "openai";
import { getSettings, Settings } from "../config/settings";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompletionOptions {
  model?: string;
  temperature?: number;
  maxRetries?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export class LLMFactory {
  private settings: Settings;
  private openaiClient?: OpenAI;

  constructor() {
    this.settings = getSettings();
    this.initializeClient();
  }

  private initializeClient(): void {
    this.openaiClient = new OpenAI({
      apiKey: this.settings.openai.apiKey,
    });
  }

  async createCompletion(
    messages: LLMMessage[],
    options: CompletionOptions = {}
  ): Promise<LLMResponse | null> {
    const providerSettings = this.settings.openai;

    const completionParams = {
      model: options.model || providerSettings.defaultModel,
      temperature: options.temperature ?? providerSettings.temperature,
      max_tokens: options.maxTokens || providerSettings.maxTokens,
    };

    try {
      if (this.openaiClient) {
        const response = await this.openaiClient.chat.completions.create({
          ...completionParams,
          messages: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        });

        return {
          content:
            response.choices[0]?.message?.content?.replace(
              /```json\n?|```/g,
              ""
            ) || "",
          usage: response.usage
            ? {
                promptTokens: response.usage.prompt_tokens,
                completionTokens: response.usage.completion_tokens,
                totalTokens: response.usage.total_tokens,
              }
            : undefined,
        };
      }
      return null;
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - LLM completion failed:`,
        error
      );
      throw error;
    }
  }

  async createStructuredCompletion<T>(
    messages: LLMMessage[],
    responseSchema: Record<string, any>,
    options: CompletionOptions = {}
  ): Promise<T> {
    const schemaInstructions = `
      You must respond with a valid JSON object that matches this schema:
      ${JSON.stringify(responseSchema, null, 2)}

      Ensure your response is valid JSON and follows the schema exactly.
    `;

    const enhancedMessages = [...messages];
    const systemIndex = enhancedMessages.findIndex(
      (msg) => msg.role === "system"
    );

    if (systemIndex >= 0) {
      enhancedMessages[systemIndex].content += "\n\n" + schemaInstructions;
    } else {
      enhancedMessages.unshift({
        role: "system",
        content: schemaInstructions,
      });
    }

    const response = await this.createCompletion(enhancedMessages, options);

    try {
      return JSON.parse(response?.content || "") as T;
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to parse structured response:`,
        error
      );
      console.error("Response content:", response?.content);
      throw new Error("Failed to parse structured response as JSON");
    }
  }
}
