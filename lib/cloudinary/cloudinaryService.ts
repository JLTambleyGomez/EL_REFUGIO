import cloudinary from "@/lib/cloudinary/cloudinary";

export const uploadImage = async (file: string, folder: string) => {
  const res = await cloudinary.uploader.upload(file, { folder,
    timeout: 120000,
    transformation: [
     { width: 4096, crop: "limit" }, 
      { quality: "auto:eco" }, 
     { fetch_format: "auto" }
    ] });
  return { url: res.secure_url, public_id: res.public_id };
};

export const deleteImage = async (publicId: string) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    console.log("Resultado de eliminación:", result);
    if (result.result === 'not found') {
      console.log("La imagen no fue encontrada o ya fue eliminada.");
    }
  } catch (error) {
    console.error("Error al eliminar imagen:", error);
  }
};
