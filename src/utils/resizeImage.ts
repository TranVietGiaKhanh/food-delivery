import { dataUrlBytes, fitWithin } from "../domain/image";

/** Mục tiêu dung lượng ảnh sau nén (sửa lỗi ảnh điện thoại quá nặng không gửi được). */
export const PHOTO_TARGET_BYTES = 150 * 1024;
const STEPS: { max: number; quality: number }[] = [
  { max: 1024, quality: 0.8 },
  { max: 800, quality: 0.7 },
  { max: 640, quality: 0.6 },
  { max: 480, quality: 0.5 },
];

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("IMAGE_LOAD_FAILED"));
    };
    img.src = url;
  });
}

/** Thu nhỏ + nén ảnh thành JPEG data URL nhỏ hơn PHOTO_TARGET_BYTES (nếu có thể). */
export async function resizeImage(file: File): Promise<{ dataUrl: string; bytes: number }> {
  if (!file.type.startsWith("image/")) throw new Error("NOT_AN_IMAGE");
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("NO_CANVAS");
  let best = "";
  for (const step of STEPS) {
    const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight, step.max);
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    best = canvas.toDataURL("image/jpeg", step.quality);
    if (dataUrlBytes(best) <= PHOTO_TARGET_BYTES) break;
  }
  return { dataUrl: best, bytes: dataUrlBytes(best) };
}
