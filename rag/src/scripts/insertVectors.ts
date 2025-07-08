import * as fs from "fs";
import * as path from "path";
import * as Papa from "papaparse";
import {
  VectorStore,
  VectorRecord,
  uuidFromTime,
} from "../database/vectorStore";

interface FAQRow {
  question: string;
  answer: string;
  category: string;
}

async function insertVectors(): Promise<void> {
  console.log(
    `[${new Date().toISOString()}] - INFO - Starting vector insertion process`
  );

  const vec = new VectorStore();

  try {
    // Read the CSV file
    const csvPath = path.join(__dirname, "../../data/faq_dataset.csv");
    const csvContent = fs.readFileSync(csvPath, "utf8");

    // Parse CSV with semicolon delimiter
    const parsed = Papa.parse<FAQRow>(csvContent, {
      header: true,
      delimiter: ";",
      skipEmptyLines: true,
    });

    if (parsed.errors.length > 0) {
      console.error(
        `[${new Date().toISOString()}] - ERROR - CSV parsing errors:`,
        parsed.errors
      );
      throw new Error("Failed to parse CSV file");
    }

    console.log(
      `[${new Date().toISOString()}] - INFO - Parsed ${
        parsed.data.length
      } rows from CSV`
    );

    // Prepare records for insertion
    const records: VectorRecord[] = [];
    const now = new Date();

    for (const row of parsed.data) {
      if (!row.question || !row.answer || !row.category) {
        console.warn(
          `[${new Date().toISOString()}] - WARN - Skipping incomplete row:`,
          row
        );
        continue;
      }

      const content = `Question: ${row.question}\nAnswer: ${row.answer}`;

      try {
        const embedding = await vec.getEmbedding(content);

        const record: VectorRecord = {
          id: uuidFromTime(now),
          metadata: {
            category: row.category,
            created_at: now.toISOString(),
          },
          contents: content,
          embedding: embedding,
        };

        records.push(record);
        console.log(
          `[${new Date().toISOString()}] - INFO - Prepared record for category: ${
            row.category
          }`
        );
      } catch (error) {
        console.error(
          `[${new Date().toISOString()}] - ERROR - Failed to generate embedding for row:`,
          row,
          error
        );
        continue;
      }
    }

    if (records.length === 0) {
      throw new Error("No valid records to insert");
    }

    // Create tables and indexes
    console.log(`[${new Date().toISOString()}] - INFO - Creating tables...`);
    await vec.createTables();

    console.log(
      `[${new Date().toISOString()}] - INFO - Creating vector index...`
    );
    await vec.createIndex();

    // Insert data
    console.log(
      `[${new Date().toISOString()}] - INFO - Inserting ${
        records.length
      } records...`
    );
    await vec.upsert(records);

    console.log(
      `[${new Date().toISOString()}] - INFO - Vector insertion completed successfully`
    );
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] - ERROR - Vector insertion failed:`,
      error
    );
    process.exit(1);
  } finally {
    await vec.close();
  }
}

if (require.main === module) {
  insertVectors().catch((error) => {
    console.error(
      `[${new Date().toISOString()}] - FATAL - Unhandled error:`,
      error
    );
    process.exit(1);
  });
}
