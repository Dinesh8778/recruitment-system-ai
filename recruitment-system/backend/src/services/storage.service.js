const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const UPLOADS_DIR = path.join(__dirname, '../../uploads/resumes');

/**
 * Saves resume file buffer to disk under uploads/resumes root directory.
 * Sanitizes original filenames and generates unique timestamp paths.
 * Returns relative path from backend directory.
 */
const saveResume = async (fileBuffer, originalName, applicantId) => {
  // Ensure storage directories exist
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const ext = path.extname(originalName).toLowerCase();
  const baseName = path.basename(originalName, ext);

  // Sanitize filename: replace spaces with dash, remove non-alphanumeric/dash
  let sanitizedBase = baseName
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '');

  if (!sanitizedBase) {
    sanitizedBase = 'resume';
  }

  const timestamp = Date.now();
  const filename = `${applicantId}-${timestamp}-${sanitizedBase}${ext}`;
  const absolutePath = path.join(UPLOADS_DIR, filename);

  await fs.promises.writeFile(absolutePath, fileBuffer);

  // Return relative file path (replacing windows backslashes)
  return path.join('uploads/resumes', filename).replace(/\\/g, '/');
};

/**
 * Deletes a file from the disk given its path.
 * Logs warnings instead of throwing error when targets are missing.
 */
const deleteResume = async (filePath) => {
  try {
    if (!filePath) return;

    const absolutePath = path.isAbsolute(filePath)
      ? filePath
      : path.join(__dirname, '../../', filePath);

    if (fs.existsSync(absolutePath)) {
      await fs.promises.unlink(absolutePath);
      logger.info(`Resume file deleted: ${absolutePath}`);
    } else {
      logger.warn(`Resume file delete target not found: ${absolutePath}`);
    }
  } catch (error) {
    logger.error(`Failed to delete resume file path: ${filePath}`, error);
  }
};

module.exports = {
  saveResume,
  deleteResume,
};
