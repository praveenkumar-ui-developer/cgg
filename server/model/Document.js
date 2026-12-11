import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true
    },

    tenantId: {
      type: String,
      required: true
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    totalChunks: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);
const Document = mongoose.model("Document", documentSchema);

export default Document;