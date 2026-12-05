import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cropImageFile, cropRectangle } from '@/lib/image-crop';
import { Check, ImageOff, LoaderCircle, RotateCcw, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';

const initialPosition = { zoom: 1, horizontal: 50, vertical: 50 };

export function ImageCropEditor({
    file,
    onApply,
    onCancel,
    label = 'Crop gambar barang',
}: {
    file: File;
    onApply: (file: File) => void;
    onCancel: () => void;
    label?: string;
}) {
    const id = useId();
    const canvas = useRef<HTMLCanvasElement>(null);
    const alive = useRef(true);
    const drag = useRef<{ x: number; y: number; horizontal: number; vertical: number } | null>(null);
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [ratio, setRatio] = useState('original');
    const [position, setPosition] = useState(initialPosition);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        alive.current = true;
        const source = new Image();
        const url = URL.createObjectURL(file);
        let active = true;
        source.src = url;
        void source
            .decode()
            .then(() => {
                if (!active) return;
                if (source.naturalWidth > 4096 || source.naturalHeight > 4096) {
                    setError('Ukuran gambar maksimal 4096 x 4096 piksel.');
                } else setImage(source);
            })
            .catch(() => {
                if (active) setError('Gambar tidak dapat dibaca. Pilih gambar lain.');
            });
        return () => {
            active = false;
            alive.current = false;
            URL.revokeObjectURL(url);
        };
    }, [file]);
    const aspect = ratio === 'original' ? (image ? image.naturalWidth / image.naturalHeight : 1) : Number(ratio);
    const rectangle = image
        ? cropRectangle(image.naturalWidth, image.naturalHeight, aspect, position.zoom, position.horizontal, position.vertical)
        : null;
    useEffect(() => {
        const target = canvas.current;
        if (!image || !rectangle || !target) return;
        const scale = Math.min(1, 640 / rectangle.width, 640 / rectangle.height);
        target.width = Math.max(1, Math.round(rectangle.width * scale));
        target.height = Math.max(1, Math.round(rectangle.height * scale));
        target.getContext('2d')?.drawImage(image, rectangle.x, rectangle.y, rectangle.width, rectangle.height, 0, 0, target.width, target.height);
    }, [image, rectangle]);
    const apply = async () => {
        if (!image || !rectangle || busy) return;
        setError('');
        setBusy(true);
        try {
            const result = await cropImageFile(image, rectangle, file.name);
            if (alive.current) onApply(result);
        } catch (failure) {
            if (alive.current) setError(failure instanceof Error ? failure.message : 'Gambar gagal diproses.');
        } finally {
            if (alive.current) setBusy(false);
        }
    };
    const move = (event: PointerEvent<HTMLCanvasElement>) => {
        if (!drag.current || !image || !rectangle || busy) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const horizontalRange = image.naturalWidth - rectangle.width;
        const verticalRange = image.naturalHeight - rectangle.height;
        const horizontal =
            horizontalRange > 0
                ? drag.current.horizontal - (((event.clientX - drag.current.x) * rectangle.width) / bounds.width / horizontalRange) * 100
                : 50;
        const vertical =
            verticalRange > 0
                ? drag.current.vertical - (((event.clientY - drag.current.y) * rectangle.height) / bounds.height / verticalRange) * 100
                : 50;
        setPosition((current) => ({
            ...current,
            horizontal: Math.max(0, Math.min(100, horizontal)),
            vertical: Math.max(0, Math.min(100, vertical)),
        }));
    };
    return (
        <section aria-label={label} className="@container w-full space-y-3 border-t pt-4" aria-busy={busy}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Rasio crop</Label>
                <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    value={ratio}
                    disabled={busy}
                    aria-label="Rasio crop"
                    onValueChange={(value) => {
                        if (value) {
                            setRatio(value);
                            setPosition(initialPosition);
                        }
                    }}
                >
                    {[
                        ['original', 'Asli'],
                        ['1', '1:1'],
                        [String(4 / 3), '4:3'],
                        [String(3 / 4), '3:4'],
                    ].map(([value, label]) => (
                        <ToggleGroupItem key={value} value={value} aria-label={`Rasio ${label}`}>
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <div className="bg-muted/40 flex min-h-40 items-center justify-center overflow-hidden rounded-md border p-2">
                {image ? (
                    <div className="relative max-w-full" style={{ width: Math.min(400, 280 * aspect), aspectRatio: String(aspect) }}>
                        <canvas
                            ref={canvas}
                            role="img"
                            aria-label="Pratinjau crop"
                            className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
                            onPointerDown={(event) => {
                                if (busy || event.button !== 0) return;
                                event.currentTarget.setPointerCapture(event.pointerId);
                                drag.current = { x: event.clientX, y: event.clientY, horizontal: position.horizontal, vertical: position.vertical };
                            }}
                            onPointerMove={move}
                            onPointerUp={() => {
                                drag.current = null;
                            }}
                            onPointerCancel={() => {
                                drag.current = null;
                            }}
                        />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 border border-white/60">
                            {Array.from({ length: 9 }, (_, index) => (
                                <span key={index} className="border border-white/20" />
                            ))}
                        </div>
                    </div>
                ) : error ? (
                    <ImageOff aria-label="Gambar tidak tersedia" className="text-muted-foreground size-5" />
                ) : (
                    <LoaderCircle aria-label="Memuat gambar crop" className="size-5 animate-spin text-teal-600" />
                )}
            </div>
            <div className="grid gap-3 @sm:grid-cols-3">
                {(
                    [
                        ['zoom', 'Zoom', 1, 3, 0.1],
                        ['horizontal', 'Posisi horizontal', 0, 100, 1],
                        ['vertical', 'Posisi vertikal', 0, 100, 1],
                    ] as const
                ).map(([key, label, min, max, step]) => (
                    <div key={key} className="space-y-2">
                        <Label htmlFor={`${id}-${key}`}>{label}</Label>
                        <input
                            id={`${id}-${key}`}
                            type="range"
                            min={min}
                            max={max}
                            step={step}
                            value={position[key]}
                            className="accent-primary w-full"
                            disabled={!image || busy}
                            onChange={(event) => setPosition((current) => ({ ...current, [key]: Number(event.target.value) }))}
                        />
                    </div>
                ))}
            </div>
            <InputError message={error} />
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Atur ulang crop"
                            disabled={busy || !image}
                            onClick={() => setPosition(initialPosition)}
                        >
                            <RotateCcw className="text-amber-600 dark:text-amber-300" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Atur ulang crop</TooltipContent>
                </Tooltip>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
                        <X className="text-rose-600 dark:text-rose-300" />
                        Batal crop
                    </Button>
                    <Button type="button" disabled={!image || busy} onClick={apply}>
                        {busy ? <LoaderCircle className="animate-spin" /> : <Check />}Terapkan crop
                    </Button>
                </div>
            </div>
        </section>
    );
}
