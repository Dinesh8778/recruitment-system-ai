const multer = require('multer');
const path = require('path');

const allowedMimeTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const allowedExtensions = ['.pdf', '.doc', '.docx'];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  // Validate both extension and MIME type
  const isExtensionValid = allowedExtensions.includes(ext);
  const isMimeTypeValid = allowedMimeTypes.includes(file.mimetype);

  if (!isExtensionValid || !isMimeTypeValid) {
    const error = new Error('Only PDF, DOC, and DOCX files are accepted');
    error.status = 415;
    error.code = 'UNSUPPORTED_MEDIA_TYPE';
    return cb(error, false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
}).single('resume');

/**
 * Express middleware checking resume file uploads.
 * Invokes multer parser, intercepts files exceeds 5MB or invalid formats,
 * and handles missing files with explicit 400 response.
 */
const uploadResume = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            error: 'Resume must be under 5MB',
            code: 'FILE_TOO_LARGE',
          });
        }
        return res.status(400).json({
          success: false,
          error: `Upload error: ${err.message}`,
          code: 'BAD_REQUEST',
        });
      }

      if (err.status) {
        return res.status(err.status).json({
          success: false,
          error: err.message,
          code: err.code,
        });
      }

      return next(err);
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No resume file uploaded. Please upload a resume.',
        code: 'MISSING_FILE',
      });
    }

    next();
  });
};

module.exports = {
  uploadResume,
};
