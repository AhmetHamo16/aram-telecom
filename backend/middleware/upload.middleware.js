const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', 'uploads', 'products');
fs.mkdirSync(uploadsDir, { recursive: true });

const allowedImageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.jfif', '.avif']);

const isAllowedImageFile = (file = {}) => {
  const mime = String(file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/pjpeg']);
  return allowedMimes.has(mime) && allowedImageExtensions.has(ext);
};

const localDiskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeBase = path
      .basename(file.originalname || 'product-image', ext)
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'product-image';

    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const { cloudinary, hasCloudinaryConfig } = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Use Cloudinary directly if configured, otherwise fallback to local disk.
// This ensures images are directly uploaded with proper URLs without manual promotion logic failing.
const storage = hasCloudinaryConfig 
  ? new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'phonepro/products',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif', 'avif'],
      },
    })
  : localDiskStorage;

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (isAllowedImageFile(file)) {
      return cb(null, true);
    }

    cb(new Error('Only image files are allowed for product uploads'));
  },
  limits: { fileSize: 15 * 1024 * 1024 }
});

module.exports = upload;
