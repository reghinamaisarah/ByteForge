import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function uploadImageToCloudinary(buffer, options = {}) {
  return await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    }).end(buffer);
  });
}

export async function extractPublicId(url) {
  try {
    // Ambil bagian setelah `/upload/`
    const path = url.split('/upload/')[1];

    // Hilangkan versi (v123...) dan ekstensi file (.jpg/.png/etc)
    const parts = path.split('/');
    const lastPart = parts.pop(); // nama file
    const withoutExtension = lastPart.split('.')[0];

    // Jika ada versi (v...), buang itu
    if (parts[0].startsWith('v') && /^\d+$/.test(parts[0].substring(1))) {
      parts.shift();
    }

    // Gabungkan kembali path-nya tanpa versi dan tanpa ekstensi
    return [...parts, withoutExtension].join('/');
  } catch (error) {
    console.error("Gagal ekstrak public_id dari URL:", error);
    return error;
  }
}

export async function destroyImageFile(public_id) {
  try {
    cloudinary.uploader.destroy(public_id);
  } catch (error) {
    return error;
  }
}

