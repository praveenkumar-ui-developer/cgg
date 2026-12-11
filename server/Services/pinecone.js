import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});

const index = pc.index({
  name: process.env.PINECONE_INDEX
});

export default index;