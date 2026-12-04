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
