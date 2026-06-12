import { v2 as cloudinary, UploadApiResponse, UploadApiOptions } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure: true,
});

/**
 * Upload buffer ke Cloudinary.
 * @param buffer - Buffer gambar (biasanya dari FormData).
 * @param options - Opsi upload Cloudinary.
 */
export async function uploadImageToCloudinary(
  buffer: Buffer,
  options: UploadApiOptions = {}
): Promise<UploadApiResponse> {
  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
}

/**
 * Ekstrak `public_id` dari URL Cloudinary.
 * @param url - URL gambar dari Cloudinary.
 * @returns public_id untuk digunakan saat destroy.
 */
export function extractPublicId(url: string): string | Error {
  try {
    const path = url.split('/upload/')[1];
    const parts = path.split('/');
    const lastPart = parts.pop()!;
    const withoutExtension = lastPart.split('.')[0];

    if (parts[0]?.startsWith('v') && /^\d+$/.test(parts[0].substring(1))) {
      parts.shift();
    }

    return [...parts, withoutExtension].join('/');
  } catch (error) {
    console.error('Gagal ekstrak public_id dari URL:', error);
    return error as Error;
  }
}

/**
 * Hapus gambar dari Cloudinary menggunakan public_id.
 * @param public_id - ID publik dari Cloudinary.
 */
export async function destroyImageFile(public_id: string): Promise<void | Error> {
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (error) {
    console.error('Gagal hapus gambar:', error);
    return error as Error;
  }
}
