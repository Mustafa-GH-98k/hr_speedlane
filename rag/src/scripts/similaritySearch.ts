import { VectorStore } from "../database/vectorStore";
import { Synthesizer } from "../services/synthesizer";

async function runSimilaritySearch(): Promise<void> {
  console.log(
    `[${new Date().toISOString()}] - INFO - Starting similarity search demonstrations`
  );

  const vec = new VectorStore();

  try {
    // relevant question
    console.log("\n=== RELEVANT QUESTION TEST ===");
    const relevantQuestion = "what shipping options do you provide?";
    console.log(`Question: ${relevantQuestion}`);

    const results = await vec.search(relevantQuestion, { limit: 3 });
    const response = await Synthesizer.generateResponse(
      relevantQuestion,
      results
    );

    console.log(`\nAnswer: ${response.answer}`);
    console.log("\nThought process:");
    response.thought_process.forEach((thought) => {
      console.log(`- ${thought}`);
    });
    console.log(`\nEnough context: ${response.enough_context}`);

    // Irrelevant question
    console.log("\n=== IRRELEVANT QUESTION TEST ===");
    const irrelevantQuestion = "What is the weather in Tokyo?";
    console.log(`Question: ${irrelevantQuestion}`);

    const irrelevantResults = await vec.search(irrelevantQuestion, {
      limit: 3,
    });
    const irrelevantResponse = await Synthesizer.generateResponse(
      irrelevantQuestion,
      irrelevantResults
    );

    console.log(`\nAnswer: ${irrelevantResponse.answer}`);
    console.log("\nThought process:");
    irrelevantResponse.thought_process.forEach((thought) => {
      console.log(`- ${thought}`);
    });
    console.log(`\nEnough context: ${irrelevantResponse.enough_context}`);
  } catch (error) {
    console.error(
      `[${new Date().toISOString()}] - ERROR - Similarity search failed:`,
      error
    );
    process.exit(1);
  } finally {
    await vec.close();
  }
}

// Run the script if called directly
if (require.main === module) {
  runSimilaritySearch().catch((error) => {
    console.error(
      `[${new Date().toISOString()}] - FATAL - Unhandled error:`,
      error
    );
    process.exit(1);
  });
}
