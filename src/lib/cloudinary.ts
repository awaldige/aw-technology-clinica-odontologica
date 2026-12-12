
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
];

export async function uploadProfessionalPhoto(
  file: File
): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Selecione uma imagem válida.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Formato inválido. Utilize JPG, JPEG ou PNG.");
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error("As credenciais do Cloudinary não estão configuradas.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "odontoprime/profissionais",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png"],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error ?? new Error("Não foi possível enviar a imagem."));
          return;
        }

        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
