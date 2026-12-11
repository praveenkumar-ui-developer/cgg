import express from "express";
import multer from "multer";
import mongoose from "mongoose";

import authMiddleware from "../middlewares/auth.js";

import Document from "../model/Document.js";

import extractPDFText from "../Services/pdfService.js";

import {
  storeDocument,
  deleteDocumentVectors
} from "../Services/ragService.js";

const router = express.Router();


// Store PDF in memory temporarily

const upload = multer({

  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {

    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);

  }

});


// UPLOAD DOCUMENT

router.post(
  "/upload",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {

    let document = null;

    try {

      if (!req.file) {
        return res.status(400).json({
          message: "Please select a PDF"
        });
      }

      // Verify PDF file signature
      if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
        return res.status(400).json({
          message: "Invalid PDF file"
        });
      }

      const tenantId = req.user.tenantId;

      // Extract PDF text

      const text = await extractPDFText(
        req.file.buffer
      );

      if (!text || !text.trim()) {
        return res.status(400).json({
          message: "No readable text found in this PDF"
        });
      }

      // Save document information in MongoDB

      document = await Document.create({

        fileName: req.file.originalname,

        tenantId: tenantId,

        userId: req.user.userId

      });

      // Create chunks and store vectors

      const totalChunks = await storeDocument(

        text,

        tenantId,

        document._id,

        req.file.originalname

      );

      document.totalChunks = totalChunks;

      await document.save();

      res.status(201).json({

        message: "Document uploaded successfully",

        document: {
          id: document._id,
          fileName: document.fileName,
          totalChunks: document.totalChunks
        }

      });

    } catch (error) {

      // Avoid leaving an incomplete MongoDB document or orphaned Pinecone chunks
      if (document) {
        await deleteDocumentVectors(document._id, req.user.tenantId).catch(() => {});
        await Document.findByIdAndDelete(document._id);
      }

      console.error(error);

      res.status(500).json({
        message: "Document processing failed",
        error: error.message
      });

    }

  }
);


// GET LOGGED-IN USER'S DOCUMENTS

router.get("/", authMiddleware, async (req, res) => {

  try {

    const documents = await Document.find({

      tenantId: req.user.tenantId,

      userId: req.user.userId

    }).select("fileName totalChunks createdAt");

    res.json(documents);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});


// DELETE DOCUMENT AND ASSOCIATED PINECONE CHUNKS

router.delete("/:id", authMiddleware, async (req, res) => {

  try {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid document ID"
      });
    }

    const document = await Document.findOne({
      _id: id,
      tenantId: req.user.tenantId,
      userId: req.user.userId
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found"
      });
    }

    await deleteDocumentVectors(
      document._id,
      req.user.tenantId,
      document.totalChunks
    );

    await document.deleteOne();

    res.json({
      message: "Document deleted successfully",
      id: document._id
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Document deletion failed",
      error: error.message
    });

  }

});


export default router;