import index from './pinecone.js';
import { generateEmbeddings } from "./embedding.js";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const DELETE_BATCH_SIZE = 1000;

// STEP 1: Split text into chunks

function splitText(text, chunkSize = 1200, overlap = 200) {

  const chunks = [];

  let start = 0;

  while (start < text.length) {

    const end = Math.min(
      start + chunkSize,
      text.length
    );

    const chunk = text.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end === text.length) {
      break;
    }

    start = end - overlap;
  }

  return chunks;
}


// STEP 2: Generate embeddings
// STEP 3: Store vectors in Pinecone

async function storeDocument(
  text,
  tenantId,
  documentId,
  fileName
) {
  if (!tenantId) {
    throw new Error("tenantId is required to store document vectors");
  }

  const chunks = splitText(text);

  if (!chunks.length) {
    throw new Error("No readable text found in PDF");
  }

  const normalizedTenantId = String(tenantId);
  const normalizedDocumentId = documentId.toString();

  // Process chunks in batches of 20
  for (let i = 0; i < chunks.length; i += 20) {
    const batch = chunks.slice(i, i + 20);

    const embeddings = await generateEmbeddings(batch);

    const vectors = batch.map((chunk, j) => ({
      id: `${normalizedDocumentId}_chunk_${i + j}`,
      values: embeddings[j],
      metadata: {
        tenantId: normalizedTenantId,
        documentId: normalizedDocumentId,
        fileName: fileName,
        text: chunk
      }
    }));

    await index.upsert({ records: vectors });
  }

  return chunks.length;
}


// STEP 4: Search relevant chunks

async function searchDocuments(question, tenantId) {
  if (!tenantId) {
    throw new Error("tenantId is required to search documents");
  }

  const embeddings = await generateEmbeddings(
    [question],
    "RETRIEVAL_QUERY"
  );

  const results = await index.query({
    vector: embeddings[0],
    topK: 4,
    filter: {
      tenantId: {
        $eq: String(tenantId)
      }
    },
    includeMetadata: true
  });

  return results.matches || [];
}


// STEP 4B: Delete document vectors by documentId and tenantId

async function listDocumentVectorIds(documentId) {
  const prefix = `${documentId}_chunk_`;
  const ids = [];
  let paginationToken;

  do {
    const page = await index.listPaginated({
      prefix,
      ...(paginationToken ? { paginationToken } : {})
    });

    if (page.vectors?.length) {
      for (const vec of page.vectors) {
        if (vec.id) {
          ids.push(vec.id);
        }
      }
    }

    paginationToken = page.pagination?.next;
  } while (paginationToken);

  return ids;
}

async function deleteDocumentVectors(documentId, tenantId, totalChunks) {
  if (!documentId || !tenantId) {
    throw new Error("documentId and tenantId are required to delete vectors");
  }

  const normalizedDocumentId = documentId.toString();
  const normalizedTenantId = String(tenantId);

  const ids =
    typeof totalChunks === "number" && totalChunks > 0
      ? Array.from(
          { length: totalChunks },
          (_, i) => `${normalizedDocumentId}_chunk_${i}`
        )
      : await listDocumentVectorIds(normalizedDocumentId);

  if (!ids.length) {
    return { deletedCount: 0 };
  }

  // Enforce tenant isolation before deleting vectors by ID
  const sample = await index.fetch({ ids: [ids[0]] });
  const record = sample.records?.[ids[0]];
  if (record?.metadata?.tenantId && record.metadata.tenantId !== normalizedTenantId) {
    throw new Error("Unauthorized vector deletion for tenant");
  }

  for (let i = 0; i < ids.length; i += DELETE_BATCH_SIZE) {
    await index.deleteMany({
      ids: ids.slice(i, i + DELETE_BATCH_SIZE)
    });
  }

  return { deletedCount: ids.length };
}


// STEP 5: Generate answer using LLM

async function generateAnswer(question, matches) {
  if (!matches.length) {
    return "I could not find relevant information in your uploaded documents.";
  }

  const context = matches
    .map(match => match.metadata?.text)
    .filter(Boolean)
    .join("\n\n");

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `
Document Context:

${context}

Question:

${question}

Answer based only on the context.
    `,
    config: {
      systemInstruction: `
You are a document question-answering assistant.

Answer using only the provided document context.

If the answer is not available in the context,
say that the information was not found.

Do not invent facts.
      `,
      temperature: 0.2
    }
  });

  return response.text;
}


export {
    splitText,
    storeDocument,
    searchDocuments,
    deleteDocumentVectors,
    generateAnswer
};