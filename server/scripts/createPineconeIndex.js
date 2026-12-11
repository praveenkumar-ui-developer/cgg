import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const INDEX_NAME = process.argv[2] || process.env.PINECONE_VECTOR_INDEX || "ask-documents-vectors";
const DIMENSION = 1536; // Verified output dimension of gemini-embedding-001 in Services/embedding.js
const METRIC = "cosine";
const CLOUD = process.env.PINECONE_CLOUD || "aws";
const REGION = process.env.PINECONE_REGION || "us-east-1";

async function createTraditionalVectorIndex() {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is missing in environment variables.");
  }

  const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const existing = await pc.indexes.list();
  const match = existing.indexes?.find((idx) => idx.name === INDEX_NAME);

  if (match) {
    const fields = match.schema?.fields || {};
    const isTraditionalDense =
      match.vectorType === "dense" &&
      match.dimension === DIMENSION &&
      match.metric === METRIC &&
      "_values" in fields &&
      Object.keys(fields).length === 1;

    if (isTraditionalDense) {
      console.log(
        `Index "${INDEX_NAME}" already exists as a traditional dense vector index (dimension=${match.dimension}, metric=${match.metric}). Skipping creation.`
      );
      return match;
    }

    throw new Error(
      `Index "${INDEX_NAME}" already exists with an incompatible configuration (dimension=${match.dimension}, metric=${match.metric}, fields=${Object.keys(fields).join(", ")}). Choose a different index name so existing data is not affected.`
    );
  }

  console.log(
    `Creating traditional dense vector index "${INDEX_NAME}" (dimension=${DIMENSION}, metric=${METRIC}, cloud=${CLOUD}, region=${REGION})...`
  );

  const created = await pc.indexes.create({
    name: INDEX_NAME,
    dimension: DIMENSION,
    metric: METRIC,
    vectorType: "dense",
    spec: {
      serverless: {
        cloud: CLOUD,
        region: REGION,
      },
    },
    waitUntilReady: true,
  });

  console.log("Index ready:", {
    name: created.name,
    dimension: created.dimension,
    metric: created.metric,
    vectorType: created.vectorType,
    host: created.host,
    status: created.status,
  });

  return created;
}

createTraditionalVectorIndex().catch((err) => {
  console.error("Failed to create Pinecone index:", err.message || err);
  process.exit(1);
});
