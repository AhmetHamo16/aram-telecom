import { backendOrigin } from '../services/api';

const uploadsOrigin = backendOrigin;

export const resolveAssetUrl = (value, fallback = '/placeholder.svg') => {
  if (!value) return fallback;

  if (typeof value === 'object') {
    return resolveAssetUrl(
      value.url ||
      value.secure_url ||
      value.image ||
      value.src ||
      value.path ||
      value.publicUrl,
      fallback
    );
  }

  if (typeof value !== 'string') return fallback;

  const normalized = value.trim().replace(/\\/g, '/');

  if (!normalized) return fallback;

  const uploadsIndex = normalized.lastIndexOf('/uploads/');
  if (uploadsIndex >= 0) {
    return `${uploadsOrigin}${normalized.slice(uploadsIndex)}`;
  }

  const apiUploadsIndex = normalized.lastIndexOf('/api/uploads/');
  if (apiUploadsIndex >= 0) {
    return `${uploadsOrigin}${normalized.slice(apiUploadsIndex + 4)}`;
  }

  if (/^https?:\/\//i.test(normalized)) return normalized;
  if (normalized.startsWith('//')) return `https:${normalized}`;

  if (normalized.startsWith('/api/uploads/')) {
    return `${uploadsOrigin}${normalized.slice(4)}`;
  }

  if (normalized.startsWith('api/uploads/')) {
    return `${uploadsOrigin}/${normalized.slice(4)}`;
  }

  if (normalized.startsWith('/uploads/')) {
    return `${uploadsOrigin}${normalized}`;
  }

  if (normalized.startsWith('uploads/')) {
    return `${uploadsOrigin}/${normalized}`;
  }

  return normalized;
};

export const isBrokenCatalogImageUrl = () => false;

export const resolveProductImage = (item, fallback = '/placeholder.svg') => {
  if (!item) return fallback;

  const pickValidImage = (images = []) => {
    if (!Array.isArray(images) || images.length === 0) return '';

    const candidates = [
      images.find((entry) => entry?.isMain && (entry?.url || entry)),
      ...images,
    ].filter(Boolean);

    let firstDetectedImage = '';

    for (const entry of candidates) {
      const value = typeof entry === 'object'
        ? (entry.url || entry.secure_url || entry.image || entry.src || entry.path || entry.publicUrl)
        : entry;

      if (typeof value === 'string' && value.trim()) {
        if (!firstDetectedImage) {
          firstDetectedImage = value;
        }

        return value;
      }
    }

    return firstDetectedImage;
  };

  const resolved = resolveAssetUrl(
    pickValidImage(item.images) ||
    item.image?.url ||
    item.image ||
    pickValidImage(item.product?.images) ||
    item.product?.image?.url ||
    item.product?.image,
    fallback
  );

  return resolved;
};

// Neutral device placeholder used whenever a product has no usable image.
export const getProductFallbackImage = () => '/placeholder.svg';
