const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, '');
if (import.meta.env.PROD && !configuredApiBaseUrl) {
  throw new Error('Production builds require VITE_API_BASE_URL.');
}
export const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3030' : configuredApiBaseUrl!;
export const CLOUDINARY_CLOUD_NAME = import.meta.env.PROD ? import.meta.env.VITE_CLOUDINARY_CLOUD_NAME : undefined;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.PROD ? import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET : undefined;
