export type CropRectangle = { x: number; y: number; width: number; height: number };

export function cropRectangle(width: number, height: number, ratio: number, zoom: number, horizontal: number, vertical: number): CropRectangle {
    if (![width, height, ratio, zoom, horizontal, vertical].every(Number.isFinite) || width <= 0 || height <= 0 || ratio <= 0) {
        throw new RangeError('Ukuran atau posisi crop tidak valid.');
    }
    const cropWidth = Math.min(width, height * ratio) / Math.min(3, Math.max(1, zoom));
    const cropHeight = cropWidth / ratio;
    return {
        x: ((width - cropWidth) * Math.min(100, Math.max(0, horizontal))) / 100,
        y: ((height - cropHeight) * Math.min(100, Math.max(0, vertical))) / 100,
        width: cropWidth,
        height: cropHeight,
    };
}

export async function cropImageFile(image: HTMLImageElement, rectangle: CropRectangle, name: string): Promise<File> {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(rectangle.width));
    canvas.height = Math.max(1, Math.round(rectangle.height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Crop tidak tersedia pada browser ini.');
    context.drawImage(image, rectangle.x, rectangle.y, rectangle.width, rectangle.height, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.95));
    if (!blob) throw new Error('Gambar gagal diproses. Coba lagi.');
    if (blob.size > 2 * 1024 * 1024) throw new Error('Hasil crop melebihi 2 MB. Pilih area lebih kecil atau gambar lain.');
    const extension = blob.type === 'image/webp' ? 'webp' : 'png';
    return new File([blob], `${name.replace(/\.[^.]+$/, '')}-crop.${extension}`, { type: blob.type });
}
