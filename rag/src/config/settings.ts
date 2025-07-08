import { config } from "dotenv";

config({ path: "./.env" });

export interface LLMSettings {
  temperature: number;
  maxTokens?: number;
  maxRetries: number;
}

export interface OpenAISettings extends LLMSettings {
  apiKey: string;
  defaultModel: string;
  embeddingModel: string;
}

export interface DatabaseSettings {
  serviceUrl: string;
}

export interface VectorStoreSettings {
  tableName: string;
  embeddingDimensions: number;
  timePartitionIntervalDays: number;
}

export interface Settings {
  openai: OpenAISettings;
  database: DatabaseSettings;
  vectorStore: VectorStoreSettings;
}

export function setupLogging(): void {
  console.log(`[${new Date().toISOString()}] - INFO - Logging setup complete`);
}

class SettingsManager {
  private static instance: Settings;

  public static getSettings(): Settings {
    if (!SettingsManager.instance) {
      SettingsManager.instance = {
        openai: {
          apiKey: process.env.OPENAI_API_KEY || "",
          defaultModel: "gpt-4o",
          embeddingModel: "text-embedding-3-small",
          temperature: 0.0,
          maxTokens: undefined,
          maxRetries: 3,
        },
        database: {
          serviceUrl: process.env.TIMESCALE_SERVICE_URL || "",
        },
        vectorStore: {
          tableName: "embeddings",
          embeddingDimensions: 1536,
          timePartitionIntervalDays: 7,
        },
      };
      setupLogging();
    }
    return SettingsManager.instance;
  }
}

export const getSettings = SettingsManager.getSettings;
