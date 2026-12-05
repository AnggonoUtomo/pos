import InputError from '@/components/input-error';
import { ImageCropEditor } from '@/components/shared/image-crop-editor';
import { ItemImage } from '@/components/shared/item-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Crop, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function ImageEditor({
    currentUrl,
    file,
    removed,
    name,
    disabled,
    error,
    onChange,
    onError,
    onEditingChange,
}: {
    currentUrl: string | null;
    file: File | null;
    removed: boolean;
    name: string;
    disabled: boolean;
    error?: string;
    onChange: (file: File | null, removed: boolean) => void;
    onError: (message: string) => void;
    onEditingChange: (editing: boolean) => void;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [original, setOriginal] = useState<File | null>(null);
    const [cropping, setCropping] = useState(false);
    useEffect(() => {
        if (!file) {
            setPreview(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);
    const reset = (remove: boolean) => {
        if (input.current) input.current.value = '';
        setOriginal(null);
        onChange(null, remove);
    };
    const editCrop = (open: boolean) => {
        setCropping(open);
        onEditingChange(open);
    };
    return (
        <div className="flex flex-wrap items-start gap-4 border-y py-4">
            <ItemImage src={removed ? null : (preview ?? currentUrl)} name={name || 'Barang'} className="size-24" />
            <div className="min-w-0 flex-1 space-y-2">
                <Label htmlFor="item-image">Gambar utama</Label>
                <Input
                    ref={input}
                    id="item-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={disabled || cropping}
                    aria-invalid={Boolean(error)}
                    aria-describedby="item-image-limit"
                    className="max-w-sm"
                    onChange={(event) => {
                        const chosen = event.target.files?.[0];
                        if (!chosen) return;
                        if (!['image/jpeg', 'image/png', 'image/webp'].includes(chosen.type) || chosen.size > 2 * 1024 * 1024) {
                            event.target.value = '';
                            onError('Pilih JPG, PNG atau WebP maksimal 2 MB.');
                            return;
                        }
                        setOriginal(chosen);
                        onChange(chosen, false);
                    }}
                />
                <p id="item-image-limit" className="text-muted-foreground text-xs">
                    JPG, PNG, WebP. Maks. 2 MB, 4096 x 4096 piksel.
                </p>
                <InputError message={error} />
            </div>
            <div className="flex shrink-0 gap-1">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="Potong gambar"
                            disabled={disabled || cropping || !file}
                            onClick={() => editCrop(true)}
                        >
                            <Crop className="size-4 text-sky-600 dark:text-sky-300" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Potong gambar</TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="Hapus gambar"
                            disabled={disabled || cropping || removed || (!file && !currentUrl)}
                            onClick={() => reset(Boolean(currentUrl))}
                        >
                            <Trash2 className="size-4 text-rose-600 dark:text-rose-300" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Hapus gambar</TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="Batalkan perubahan gambar"
                            disabled={disabled || cropping || (!file && !removed)}
                            onClick={() => reset(false)}
                        >
                            <RotateCcw className="size-4 text-amber-600 dark:text-amber-300" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Batalkan perubahan gambar</TooltipContent>
                </Tooltip>
            </div>
            {cropping && file && (
                <ImageCropEditor
                    file={original ?? file}
                    onCancel={() => editCrop(false)}
                    onApply={(result) => {
                        onChange(result, false);
                        editCrop(false);
                    }}
                />
            )}
        </div>
    );
}
