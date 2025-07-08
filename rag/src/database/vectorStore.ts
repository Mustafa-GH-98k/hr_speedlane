import { Pool } from "pg";
import OpenAI from "openai";
import { v1 as uuidv1 } from "uuid";
import { getSettings, Settings } from "../config/settings";

export interface VectorRecord {
  id: string;
  metadata: Record<string, any>;
  contents: string;
  embedding: number[];
}

export interface SearchResult {
  id: string;
  metadata: Record<string, any>;
  content: string;
  embedding: number[];
  distance: number;
}

export interface TimeRange {
  startDate: Date;
  endDate: Date;
}

export interface SearchOptions {
  limit?: number;
  metadataFilter?: Record<string, any>;
  timeRange?: TimeRange;
}

export class VectorStore {
  private settings: Settings;
  private openaiClient: OpenAI;
  private pool: Pool;
  private embeddingModel: string;

  constructor() {
    this.settings = getSettings();
    this.openaiClient = new OpenAI({
      apiKey: this.settings.openai.apiKey,
    });
    this.embeddingModel = this.settings.openai.embeddingModel;

    this.pool = new Pool({
      connectionString: this.settings.database.serviceUrl,
    });
  }

  async getEmbedding(text: string): Promise<number[]> {
    const cleanText = text.replace(/\n/g, " ");
    const startTime = Date.now();

    try {
      const response = await this.openaiClient.embeddings.create({
        input: [cleanText],
        model: this.embeddingModel,
      });

      const elapsedTime = (Date.now() - startTime) / 1000;
      console.log(
        `[${new Date().toISOString()}] - INFO - Embedding generated in ${elapsedTime.toFixed(
          3
        )} seconds`
      );

      return response.data[0].embedding;
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to generate embedding:`,
        error
      );
      throw error;
    }
  }

  async createTables(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
      await client.query('CREATE EXTENSION IF NOT EXISTS "timescaledb"');
      await client.query('CREATE EXTENSION IF NOT EXISTS "vectorscale"');

      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS ${this.settings.vectorStore.tableName} (
          id UUID PRIMARY KEY,
          metadata JSONB,
          contents TEXT,
          embedding VECTOR(${this.settings.vectorStore.embeddingDimensions}),
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `;

      await client.query(createTableQuery);

      console.log(
        `[${new Date().toISOString()}] - INFO - Tables created successfully`
      );
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to create tables:`,
        error
      );
      throw error;
    } finally {
      client.release();
    }
  }

  async createIndex(): Promise<void> {
    const client = await this.pool.connect();
    try {
      const indexQuery = `
        CREATE INDEX IF NOT EXISTS ${this.settings.vectorStore.tableName}_embedding_idx 
        ON ${this.settings.vectorStore.tableName} 
        USING diskann (embedding);
      `;

      await client.query(indexQuery);
      console.log(
        `[${new Date().toISOString()}] - INFO - Vector index created successfully`
      );
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to create index:`,
        error
      );
      throw error;
    } finally {
      client.release();
    }
  }

  async dropIndex(): Promise<void> {
    const client = await this.pool.connect();
    try {
      const dropQuery = `DROP INDEX IF EXISTS ${this.settings.vectorStore.tableName}_embedding_idx;`;
      await client.query(dropQuery);
      console.log(
        `[${new Date().toISOString()}] - INFO - Vector index dropped successfully`
      );
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to drop index:`,
        error
      );
      throw error;
    } finally {
      client.release();
    }
  }

  async upsert(records: VectorRecord[]): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      for (const record of records) {
        const upsertQuery = `
          INSERT INTO ${this.settings.vectorStore.tableName} (id, metadata, contents, embedding, created_at)
          VALUES ($1, $2, $3, $4, NOW())
          ON CONFLICT (id) 
          DO UPDATE SET 
            metadata = EXCLUDED.metadata,
            contents = EXCLUDED.contents,
            embedding = EXCLUDED.embedding,
            created_at = EXCLUDED.created_at;
        `;

        await client.query(upsertQuery, [
          record.id,
          JSON.stringify(record.metadata),
          record.contents,
          `[${record.embedding.join(",")}]`,
        ]);
      }

      await client.query("COMMIT");
      console.log(
        `[${new Date().toISOString()}] - INFO - Inserted ${
          records.length
        } records into ${this.settings.vectorStore.tableName}`
      );
    } catch (error) {
      await client.query("ROLLBACK");
      console.error(
        `[${new Date().toISOString()}] - ERROR - Failed to upsert records:`,
        error
      );
      throw error;
    } finally {
      client.release();
    }
  }

  async search(
    queryText: string,
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    const { limit = 5, metadataFilter, timeRange } = options;

    const queryEmbedding = await this.getEmbedding(queryText);
    const startTime = Date.now();

    const client = await this.pool.connect();
    try {
      let query = `
        SELECT 
          id,
          metadata,
          contents as content,
          embedding,
          embedding <=> $1 as distance
        FROM ${this.settings.vectorStore.tableName}
      `;

      const params: any[] = [`[${queryEmbedding.join(",")}]`];
      const conditions: string[] = [];

      if (metadataFilter) {
        Object.entries(metadataFilter).forEach(([key, value], index) => {
          conditions.push(`metadata->>'${key}' = $${params.length + 1}`);
          params.push(value);
        });
      }

      if (timeRange) {
        conditions.push(`created_at >= $${params.length + 1}`);
        params.push(timeRange.startDate.toISOString());
        conditions.push(`created_at <= $${params.length + 1}`);
        params.push(timeRange.endDate.toISOString());
      }

      if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(" AND ")}`;
      }

      query += ` ORDER BY embedding <=> $1 LIMIT $${params.length + 1}`;
      params.push(limit);

      const result = await client.query(query, params);

      const elapsedTime = (Date.now() - startTime) / 1000;
      console.log(
        `[${new Date().toISOString()}] - INFO - Vector search completed in ${elapsedTime.toFixed(
          3
        )} seconds`
      );

      return result.rows.map((row) => ({
        id: row.id,
        metadata: row.metadata,
        content: row.content,
        embedding: this.parseEmbedding(row.embedding),
        distance: parseFloat(row.distance),
      }));
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - Search failed:`,
        error
      );
      throw error;
    } finally {
      client.release();
    }
  }

  private parseEmbedding(embeddingStr: string): number[] {
    // Parse PostgreSQL array format: [1.0,2.0,3.0]
    return embeddingStr
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((num) => parseFloat(num.trim()));
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// Utility function to generate UUID from time
export function uuidFromTime(date: Date = new Date()): string {
  return uuidv1({
    msecs: date.getTime(),
  });
}
