import express from 'express'

import authMiddleware from "../middlewares/auth.js"

import {
  searchDocuments,
  generateAnswer
} from "../Services/ragService.js"

const router = express.Router();


// ASK QUESTION

router.post("/ask", authMiddleware, async (req, res) => {

  try {

    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        message: "Please enter a question"
      });
    }

    // Get tenant from verified JWT
    const tenantId = req.user.tenantId;

    // Search only this tenant's vectors
    const matches = await searchDocuments(
      question,
      tenantId
    );

    // Generate answer
    const answer = await generateAnswer(
      question,
      matches
    );

    const sources = matches.map(match => ({

      fileName: match.metadata.fileName,

      documentId: match.metadata.documentId,

      score: match.score

    }));

    res.json({

      question,

      answer,

    //   sources

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Unable to answer question",
      error: error.message
    });

  }

});


export default router