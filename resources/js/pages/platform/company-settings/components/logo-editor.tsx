import AppLogoIcon from '@/components/app-logo-icon';
import InputError from '@/components/input-error';
import { ImageCropEditor } from '@/components/shared/image-crop-editor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Crop, ImagePlus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function LogoEditor({
    currentUrl,
    file,
    removed,
    disabled,
    error,
    onChange,
    onError,
    onEditingChange,
}: {
    currentUrl: string | null;
    file: File | null;
    removed: boolean;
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
    const editCrop = (open: boolean) => {
        setCropping(open);
        onEditingChange(open);
    };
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
    return (
        <aside
            aria-label="Logo toko"
            className="min-w-0 self-start overflow-hidden rounded-md border border-[var(--app-border)] bg-[var(--app-panel)]"
        >
            <div className="flex items-center gap-2 border-b border-[var(--app-border)] bg-[var(--app-panel-strong)] px-5 py-4">
                <ImagePlus className="size-5 text-violet-600 dark:text-violet-300" />
                <h2 className="font-semibold">Logo toko</h2>
            </div>
            <div className="space-y-5 p-5">
                <div className="flex justify-center py-3">
                    <div
                        data-testid="company-logo-preview"
                        className="flex size-40 items-center justify-center rounded-md border border-dashed border-[var(--app-border)] bg-white p-4 text-indigo-600"
                    >
                        <AppLogoIcon src={removed ? null : (preview ?? currentUrl)} className="size-full fill-current" />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="company-logo">File logo</Label>
                    <Input
                        ref={input}
                        id="company-logo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={disabled || cropping}
                        aria-invalid={Boolean(error)}
                        aria-describedby="company-logo-limit"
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
                    <p id="company-logo-limit" className="text-muted-foreground text-xs">
                        JPG, PNG, WebP. Maks. 2 MB, 4096 x 4096 piksel.
                    </p>
                    <InputError message={error} />
                </div>
                <div className="flex items-center justify-end gap-1 border-t pt-3">
                    {[
                        {
                            label: 'Potong logo',
                            icon: Crop,
                            disabled: disabled || cropping || !file,
                            action: () => editCrop(true),
                            color: 'text-sky-600 dark:text-sky-300',
                        },
                        {
                            label: 'Hapus logo',
                            icon: Trash2,
                            disabled: disabled || cropping || removed || (!file && !currentUrl),
                            action: () => reset(Boolean(currentUrl)),
                            color: 'text-rose-600 dark:text-rose-300',
                        },
                        {
                            label: 'Batalkan perubahan logo',
                            icon: RotateCcw,
                            disabled: disabled || cropping || (!file && !removed),
                            action: () => reset(false),
                            color: 'text-amber-600 dark:text-amber-300',
                        },
                    ].map((item) => (
                        <Tooltip key={item.label}>
                            <TooltipTrigger asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={item.label}
                                    disabled={item.disabled}
                                    onClick={item.action}
                                >
                                    <item.icon className={item.color} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>{item.label}</TooltipContent>
                        </Tooltip>
                    ))}
                </div>
                {cropping && file && (
                    <ImageCropEditor
                        file={original ?? file}
                        label="Crop logo"
                        onCancel={() => editCrop(false)}
                        onApply={(result) => {
                            onChange(result, false);
                            editCrop(false);
                        }}
                    />
                )}
            </div>
        </aside>
    );
}
