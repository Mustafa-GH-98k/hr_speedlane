# TypeScript RAG System with pgvectorscale

A RAG system built with TypeScript TimescaleDB, compatible with OpenAI models.

## Features

- **Vector Search**: Uses TimescaleDB for storing vectors, indexing and performing similarity search
- **LLM Support**: Compatible with OpenAI models
- **Advanced Filtering**: Supports metadata filtering and time-range queries

## Prerequisites

- Node.js >= 18
- OpenAI API Key

## Quick Start

### 1. Environment Setup

```bash
# Clone the project directory
git clone git@github.com:Speedlane/rag-demo.git
cd rag-demo

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys
```

### 2. Database Setup

- Login or signup to timescale https://console.cloud.timescale.com/
- Create a database
- After creating the database you will obtain a service URL, assign it to `TIMESCALE_SERVICE_URL` inside the .env file

### 3. Prepare Your Data

A sample dataset is provided as a CSV file under [/data/faq_dataset.csv](/data/faq_dataset.csv). Feel free to replace it but make sure to follow the format below:

```csv
question;answer;category
What are your shipping options?;We offer standard and express shipping.;Shipping
How do I return an item?;You can return items within 30 days.;Returns
```

### 4. Run the Project

- First command is to populate the data and store it in the database:

```bash
# Insert vectors into the database
npm run insert
```

- In order to test the RAG system:

```bash
# Run similarity search demonstrations
npm run search
```

## Usage Examples

### Basic Query

```typescript
import { RAGSystem } from './src/index';

const rag = new RAGSystem();
await rag.initialize();

const result = await rag.query("What are your shipping options?");
console.log(result.answer);
```

### Advanced Filtering

```typescript
// Filter by category
const result = await rag.query("Shipping question", {
  limit: 5,
  metadataFilter: { category: "Shipping" }
});

// Time-based filtering
const result = await rag.query("Recent updates", {
  limit: 3,
  timeRange: {
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }
});
```

## Configuration

### Environment Variables

```bash
OPENAI_API_KEY=your_openai_api_key
TIMESCALE_SERVICE_URL=postgresql://postgres:password@localhost:5432/postgres
```

### Settings Customization

Modify `src/config/settings.ts` to customize:

- LLM parameters (temperature, max tokens, etc.)
- Vector store settings (table name, dimensions)
- Database connection settings
