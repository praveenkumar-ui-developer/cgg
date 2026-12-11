import { jest } from "@jest/globals";

const mockUpsert = jest.fn().mockResolvedValue(undefined);
const mockQuery = jest.fn();
const mockFetch = jest.fn();
const mockDeleteMany = jest.fn().mockResolvedValue(undefined);
const mockListPaginated = jest.fn();
const mockGenerateEmbeddings = jest.fn();
const mockGenerateContent = jest.fn();

await jest.unstable_mockModule("../Services/pinecone.js", () => ({
  default: {
    upsert: mockUpsert,
    query: mockQuery,
    fetch: mockFetch,
    deleteMany: mockDeleteMany,
    listPaginated: mockListPaginated,
  },
}));

await jest.unstable_mockModule("../Services/embedding.js", () => ({
  generateEmbeddings: mockGenerateEmbeddings,
}));

await jest.unstable_mockModule("@google/genai", () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

const {
  splitText,
  storeDocument,
  searchDocuments,
  deleteDocumentVectors,
  generateAnswer,
} = await import("../Services/ragService.js");

describe("RAG Service (Traditional Dense Vector Index)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("splitText splits long text with configured chunkSize and overlap", () => {
    const text = "a".repeat(2500);
    const chunks = splitText(text, 1200, 200);
    expect(chunks.length).toBe(3);
    expect(chunks[0].length).toBe(1200);
    expect(chunks[1].length).toBe(1200);
    expect(chunks[2].length).toBe(500);
  });

  test("storeDocument upserts { records: vectors } with 1536-dim embeddings and metadata", async () => {
    const fakeVector = Array(1536).fill(0.01);
    mockGenerateEmbeddings.mockResolvedValue([fakeVector]);

    const totalChunks = await storeDocument(
      "Hello vector database",
      "tenant-123",
      "doc-456",
      "sample.pdf"
    );

    expect(totalChunks).toBe(1);
    expect(mockGenerateEmbeddings).toHaveBeenCalledWith(["Hello vector database"]);
    expect(mockUpsert).toHaveBeenCalledWith({
      records: [
        {
          id: "doc-456_chunk_0",
          values: fakeVector,
          metadata: {
            tenantId: "tenant-123",
            documentId: "doc-456",
            fileName: "sample.pdf",
            text: "Hello vector database",
          },
        },
      ],
    });
  });

  test("searchDocuments queries Pinecone with RETRIEVAL_QUERY embedding and tenantId filter", async () => {
    const fakeQueryVector = Array(1536).fill(0.02);
    mockGenerateEmbeddings.mockResolvedValue([fakeQueryVector]);
    mockQuery.mockResolvedValue({
      matches: [
        {
          id: "doc-456_chunk_0",
          score: 0.91,
          metadata: { tenantId: "tenant-123", documentId: "doc-456", fileName: "sample.pdf", text: "Hello" },
        },
      ],
    });

    const matches = await searchDocuments("What is in sample?", "tenant-123");

    expect(mockGenerateEmbeddings).toHaveBeenCalledWith(["What is in sample?"], "RETRIEVAL_QUERY");
    expect(mockQuery).toHaveBeenCalledWith({
      vector: fakeQueryVector,
      topK: 4,
      filter: {
        tenantId: { $eq: "tenant-123" },
      },
      includeMetadata: true,
    });
    expect(matches).toHaveLength(1);
  });

  test("deleteDocumentVectors verifies tenant ownership and deletes chunk IDs", async () => {
    mockFetch.mockResolvedValue({
      records: {
        "doc-456_chunk_0": {
          metadata: { tenantId: "tenant-123" },
        },
      },
    });

    const result = await deleteDocumentVectors("doc-456", "tenant-123", 2);

    expect(mockFetch).toHaveBeenCalledWith({ ids: ["doc-456_chunk_0"] });
    expect(mockDeleteMany).toHaveBeenCalledWith({
      ids: ["doc-456_chunk_0", "doc-456_chunk_1"],
    });
    expect(result).toEqual({ deletedCount: 2 });
  });

  test("deleteDocumentVectors blocks cross-tenant deletion", async () => {
    mockFetch.mockResolvedValue({
      records: {
        "doc-456_chunk_0": {
          metadata: { tenantId: "tenant-123" },
        },
      },
    });

    await expect(deleteDocumentVectors("doc-456", "tenant-999", 1)).rejects.toThrow(
      "Unauthorized vector deletion for tenant"
    );
    expect(mockDeleteMany).not.toHaveBeenCalled();
  });

  test("generateAnswer calls Gemini with retrieved context", async () => {
    mockGenerateContent.mockResolvedValue({ text: "Answer from context." });

    const answer = await generateAnswer("Question?", [
      { metadata: { text: "Context snippet" } },
    ]);

    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    expect(answer).toBe("Answer from context.");
  });
});
