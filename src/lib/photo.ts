export function fitSize(w: number, h: number, max = 1280): { w: number; h: number } {
  const scale = Math.min(1, max / Math.max(w, h))
  return { w: Math.round(w * scale), h: Math.round(h * scale) }
}

/** Downscales and re-encodes an image as JPEG so uploads and caches stay small. */
export async function compressPhoto(file: Blob, max = 1280, quality = 0.7): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const { w, h } = fitSize(bitmap.width, bitmap.height, max)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('compress failed'))), 'image/jpeg', quality),
  )
}
