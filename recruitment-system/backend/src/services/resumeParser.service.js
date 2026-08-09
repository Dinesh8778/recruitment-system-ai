const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const Tesseract = require('tesseract.js');
const { fromBuffer } = require('pdf2pic');
const os = require('os');
const logger = require('../utils/logger');

/**
 * Extracts raw textual content from PDF, DOC, or DOCX document buffers.
 * Integrates fallback OCR (tesseract.js) for scanned/empty digital PDFs.
 */
const extractText = async (fileBuffer, mimeType) => {
  if (mimeType === 'application/pdf') {
    let text = '';
    let parsedSuccess = false;

    // Phase 1: Try reading digital PDF text first
    try {
      const parsed = await pdfParse(fileBuffer);
      text = parsed.text || '';
      if (text.trim().length >= 100) {
        parsedSuccess = true;
      }
    } catch (parseError) {
      logger.error('Digital PDF parse error, moving to OCR.', parseError);
    }

    if (parsedSuccess) {
      return text;
    }

    // Phase 2: If the text is empty or less than 100 characters, it might be a scanned image PDF. Run OCR.
    try {
      logger.info('Digital text output too short. Starting scanned PDF OCR...');
      
      const options = {
        density: 150,
        savePath: os.tmpdir(),
        saveFilename: `ocr-${Date.now()}`,
        format: 'png',
        width: 800,
        height: 1000,
      };

      const convert = fromBuffer(fileBuffer, options);
      let ocrText = '';

      // Try OCR on Page 1
      try {
        const page1 = await convert(1, { responseType: 'base64' });
        if (page1 && page1.base64) {
          const buffer = Buffer.from(page1.base64, 'base64');
          const result = await Tesseract.recognize(buffer, 'eng');
          ocrText += (result.data.text || '') + '\n';
        }
      } catch (page1Error) {
        logger.error('OCR Page 1 conversion failed:', page1Error);
      }

      // Try OCR on Page 2
      try {
        const page2 = await convert(2, { responseType: 'base64' });
        if (page2 && page2.base64) {
          const buffer = Buffer.from(page2.base64, 'base64');
          const result = await Tesseract.recognize(buffer, 'eng');
          ocrText += (result.data.text || '') + '\n';
        }
      } catch (page2Error) {
        logger.debug('OCR Page 2 conversion skipped or failed (un-scannable pages or page limit reached):', page2Error);
      }

      if (ocrText.trim().length >= 50) {
        return ocrText;
      }
    } catch (ocrError) {
      logger.error('PDF OCR pipeline execution failed:', ocrError);
    }

    throw new Error('Could not extract text from this PDF. Please upload a text-based or clearly scanned PDF.');
  }

  if (
    mimeType === 'application/msword' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value || '';
    } catch (docError) {
      logger.error('Mammoth Microsoft doc extraction failure:', docError);
      throw new Error('Could not extract text from this Word document.');
    }
  }

  throw new Error('Unsupported mimeType passed to resume parser.');
};

/**
 * Collapses whitespace, removes non-printable markup symbols, removes page noise,
 * and caps output space to 8000 characters.
 */
const cleanText = (rawText) => {
  if (!rawText) return '';

  // 1. Remove non-printable / control markup (keep ascii, common puncts)
  let cleaned = rawText.replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');

  // 2. Remove common resume noise like page totals
  cleaned = cleaned.replace(/Page\s+\d+\s+of\s+\d+/gi, '');
  // Line-isolated numbers
  cleaned = cleaned.replace(/^\s*\d+\s*$/gm, '');

  // 3. Collapse multiple spaces/newlines down to single spaces/newlines
  cleaned = cleaned.replace(/\s+/g, (match) => {
    return match.includes('\n') ? '\n' : ' ';
  });

  return cleaned.trim().slice(0, 8000);
};

module.exports = {
  extractText,
  cleanText,
};
