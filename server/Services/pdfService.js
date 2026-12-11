import { PDFParse } from "pdf-parse";
async function extractPDFText(buffer) {

  const parser = new PDFParse({
    data: buffer
  });

  try {

    const result = await parser.getText();

    return result.text;

  } finally {

    await parser.destroy();

  }
}

export default extractPDFText;