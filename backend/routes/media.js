const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();
const UPLOADS_DIR = path.join(__dirname, '../uploads');
const FALLBACK_PREVIEW = '/uploads/banner1.png';

function normalizeUploadsPath(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const withoutOrigin = raw.replace(/^https?:\/\/[^/]+/i, '');
  const cleaned = withoutOrigin.replace(/\\/g, '/').replace(/^\.?\//, '/');
  if (cleaned.startsWith('/uploads/')) return cleaned;
  return '';
}

function resolveExistingUploadForRecord(file) {
  const storedName = String(file?.stored_name || '').trim();
  if (storedName) {
    const storedPath = path.join(UPLOADS_DIR, storedName);
    if (fs.existsSync(storedPath)) return `/uploads/${storedName}`;
  }

  const byPath = normalizeUploadsPath(file?.file_path || file?.file_url || '');
  if (byPath) {
    const fileName = path.basename(byPath);
    const absolute = path.join(UPLOADS_DIR, fileName);
    if (fs.existsSync(absolute)) return `/uploads/${fileName}`;
  }

  const byOriginalName = String(file?.file_name || '').trim();
  if (byOriginalName) {
    const absolute = path.join(UPLOADS_DIR, byOriginalName);
    if (fs.existsSync(absolute)) return `/uploads/${byOriginalName}`;
  }

  return '';
}

function toAbsoluteUrl(req, uploadsPath) {
  const pathValue = String(uploadsPath || '').trim();
  if (!pathValue) return '';
  return `${req.protocol}://${req.get('host')}${pathValue.startsWith('/') ? pathValue : `/${pathValue}`}`;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, path.join(__dirname, '../uploads')); },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, uuidv4() + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const mimeAllowed = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'application/pdf',
  ]);

  const extAllowed = new Set([
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.gif',
    '.svg',
    '.pdf',
  ]);

  const ext = path.extname(file.originalname || '').toLowerCase();
  const ok = mimeAllowed.has(file.mimetype) || extAllowed.has(ext);

  ok
    ? cb(null, true)
    : cb(new Error('Only JPG, JPEG, PNG, WEBP, GIF, SVG images and PDF files are allowed'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const fileUrl = req.protocol + '://' + req.get('host') + '/uploads/' + req.file.filename;
    await db.query(
      `INSERT INTO media (file_name, stored_name, file_path, file_url, file_type, file_size, alt_text, uploaded_by) VALUES (?,?,?,?,?,?,?,?)`,
      [req.file.originalname, req.file.filename, '/uploads/' + req.file.filename, fileUrl, req.file.mimetype, req.file.size, req.body.alt_text||null, req.user.id]
    );
    res.status(201).json({ success: true, message: 'File uploaded', data: { url: fileUrl, filename: req.file.filename, type: req.file.mimetype, size: req.file.size } });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Upload failed' }); }
});

router.get('/', protect, async (req, res) => {
  try {
    const [files] = await db.query('SELECT * FROM media ORDER BY created_at DESC');
    const hydrated = files.map((file) => {
      const existingPath = resolveExistingUploadForRecord(file);
      const previewPath = existingPath || FALLBACK_PREVIEW;
      const previewUrl = toAbsoluteUrl(req, previewPath);
      const isMissing = !existingPath;
      return {
        ...file,
        is_missing: isMissing,
        resolved_file_path: existingPath || null,
        preview_path: previewPath,
        preview_url: previewUrl,
      };
    });
    res.json({ success: true, data: hydrated });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const [files] = await db.query('SELECT * FROM media WHERE id = ?', [req.params.id]);
    if (files.length === 0) return res.status(404).json({ success: false, message: 'File not found' });
    const filePath = path.join(__dirname, '..', files[0].file_path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await db.query('DELETE FROM media WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'File deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;
