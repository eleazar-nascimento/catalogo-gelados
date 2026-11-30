import { supabase } from './supabase';

const BUCKET_NAME = 'product-images';
const PUBLIC_SEGMENT = `/storage/v1/object/public/${BUCKET_NAME}/`;

const loadFileAsImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });

const canvasToBlob = (
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });

async function compressImage(
  file: File,
  maxDimension = 640,
  quality = 0.8
): Promise<{ blob: Blob; contentType: string; ext: string; dataUrl: string }> {
  const img = await loadFileAsImage(file);

  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetWidth);
  canvas.height = Math.max(1, targetHeight);

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Navegador não suporta processamento de imagem.');

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // Tenta WebP primeiro (menor tamanho); cai para JPEG se o navegador não suportar
  let contentType = 'image/webp';
  let ext = 'webp';
  let blob = await canvasToBlob(canvas, contentType, quality);

  if (!blob || blob.type !== 'image/webp') {
    contentType = 'image/jpeg';
    ext = 'jpg';
    blob = await canvasToBlob(canvas, contentType, quality);
  }

  if (!blob) {
    throw new Error('Não foi possível comprimir a imagem.');
  }

  const dataUrl = canvas.toDataURL(contentType, quality);
  return { blob, contentType, ext, dataUrl };
}

export async function uploadProductImage(
  file: File,
  productKey: string
): Promise<string> {
  const { blob, contentType, ext, dataUrl } = await compressImage(file);

  // Modo offline / localStorage: salva o dataUrl já comprimido (~40-60 KB)
  if (!supabase) {
    return dataUrl;
  }

  const safeKey = productKey.replace(/[^a-zA-Z0-9_-]/g, '');
  const filePath = `${safeKey || 'item'}_${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, blob, {
      contentType,
      cacheControl: '31536000',
      upsert: true,
    });

  if (error) {
    throw new Error(error.message || 'Erro ao enviar foto para o Supabase.');
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function deleteProductImage(imageUrl?: string): Promise<void> {
  if (!supabase || !imageUrl) return;
  const idx = imageUrl.indexOf(PUBLIC_SEGMENT);
  if (idx === -1) return;

  const path = decodeURIComponent(imageUrl.slice(idx + PUBLIC_SEGMENT.length));
  if (!path) return;

  await supabase.storage.from(BUCKET_NAME).remove([path]);
}
