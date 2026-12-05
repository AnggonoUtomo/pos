import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShortcutDropdown } from '@/components/workspace-shortcuts';
import { usePermission } from '@/hooks/use-permission';
import AppLayout from '@/layouts/app-layout';
import { APP_NAME } from '@/lib/app-brand';
import type { ReceiptLogoPosition } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Building2, CheckCircle2, LoaderCircle, MapPin, Phone, ReceiptText, Save, ShieldCheck, Store } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { LogoEditor } from './components/logo-editor';

type Settings = {
    name: string;
    address: string;
    phone: string;
    receipt_footer: string;
    version: number;
    logo_url: string | null;
    receipt_logo_position: ReceiptLogoPosition;
};
const values = (settings: Settings) => ({
    name: settings.name,
    address: settings.address,
    phone: settings.phone,
    receipt_footer: settings.receipt_footer,
    version: settings.version,
    logo: null as File | null,
    remove_logo: false,
    receipt_logo_position: settings.receipt_logo_position ?? 'left',
});

export default function CompanySettings({ settings }: { settings: Settings }) {
    const { can } = usePermission();
    const editable = can('platform.company-settings.manage');
    const form = useForm(values(settings));
    const formRef = useRef<HTMLFormElement>(null);
    const [cropping, setCropping] = useState(false);
    useEffect(() => {
        const key = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && editable) {
                event.preventDefault();
                formRef.current?.requestSubmit();
            }
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [editable]);
    const disabled = !editable || form.processing;
    return (
        <AppLayout breadcrumbs={[{ title: 'Pengaturan toko', href: route('platform.company-settings.index') }]}>
            <Head title="Pengaturan toko" />
            <WorkspaceShortcutDropdown
                title="Pengaturan toko"
                shortcuts={[{ label: 'Simpan', description: 'Simpan pengaturan', keys: ['Ctrl/Cmd', 'Enter'], disabled: !editable }]}
            />
            <section className="min-w-0 flex-1 space-y-6 p-4 lg:p-6">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--app-border)] pb-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-cyan-500/20 bg-cyan-500/10">
                            <Store className="size-6 text-cyan-700 dark:text-cyan-300" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-muted-foreground text-xs font-medium">{APP_NAME}</p>
                            <h1 className="text-xl font-semibold">Pengaturan toko</h1>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className={editable ? 'gap-1.5 border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'gap-1.5'}
                    >
                        <ShieldCheck className="size-3.5" />
                        {editable ? 'Akses pengelola' : 'Hanya lihat'}
                    </Badge>
                </header>
                <form
                    ref={formRef}
                    className="space-y-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (disabled || cropping) return;
                        form.transform((data) => (data.logo ? { ...data, _method: 'put' } : data));
                        const options: Parameters<typeof form.put>[1] = {
                            preserveScroll: true,
                            onSuccess: (page) => {
                                const next = values(page.props.settings as Settings);
                                form.setData(next);
                                form.setDefaults(next);
                                toast.success('Pengaturan toko tersimpan.');
                            },
                            onError: () => toast.error('Pengaturan belum tersimpan. Periksa isian atau muat ulang.'),
                        };
                        if (form.data.logo) form.post(route('platform.company-settings.update'), { ...options, forceFormData: true });
                        else form.put(route('platform.company-settings.update'), options);
                    }}
                >
                    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
                        <fieldset
                            disabled={disabled}
                            className="min-w-0 overflow-hidden rounded-md border border-[var(--app-border)] bg-[var(--app-panel)]"
                        >
                            <div className="flex items-center gap-2 border-b border-[var(--app-border)] bg-[var(--app-panel-strong)] px-5 py-4">
                                <Building2 className="size-5 text-blue-600 dark:text-blue-300" />
                                <h2 className="font-semibold">Identitas dan kontak</h2>
                            </div>
                            <div className="space-y-5 p-5">
                                <div className="space-y-2">
                                    <Label htmlFor="company-name">Nama toko</Label>
                                    <Input
                                        id="company-name"
                                        value={form.data.name}
                                        maxLength={150}
                                        required
                                        aria-invalid={Boolean(form.errors.name)}
                                        onChange={(event) => form.setData('name', event.target.value)}
                                    />
                                    <InputError message={form.errors.name} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company-address" className="flex items-center gap-1.5">
                                        <MapPin className="size-4 text-rose-600 dark:text-rose-300" />
                                        Alamat
                                    </Label>
                                    <Textarea
                                        id="company-address"
                                        className="min-h-24 resize-y"
                                        value={form.data.address}
                                        maxLength={500}
                                        aria-invalid={Boolean(form.errors.address)}
                                        onChange={(event) => form.setData('address', event.target.value)}
                                    />
                                    <InputError message={form.errors.address} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="company-phone" className="flex items-center gap-1.5">
                                        <Phone className="size-4 text-teal-600 dark:text-teal-300" />
                                        Telepon
                                    </Label>
                                    <Input
                                        id="company-phone"
                                        type="tel"
                                        value={form.data.phone}
                                        maxLength={50}
                                        aria-invalid={Boolean(form.errors.phone)}
                                        onChange={(event) => form.setData('phone', event.target.value)}
                                    />
                                    <InputError message={form.errors.phone} />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 border-y border-[var(--app-border)] bg-[var(--app-panel-strong)] px-5 py-4">
                                <ReceiptText className="size-5 text-amber-600 dark:text-amber-300" />
                                <h2 className="font-semibold">Pengaturan struk</h2>
                            </div>
                            <div className="space-y-2 p-5">
                                <Label htmlFor="receipt-logo-position">Posisi logo pada struk</Label>
                                <Select
                                    value={form.data.receipt_logo_position}
                                    onValueChange={(value: ReceiptLogoPosition) => form.setData('receipt_logo_position', value)}
                                    disabled={disabled}
                                >
                                    <SelectTrigger
                                        id="receipt-logo-position"
                                        className="w-full"
                                        aria-invalid={Boolean(form.errors.receipt_logo_position)}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="left">Kiri, sejajar nama toko</SelectItem>
                                        <SelectItem value="top">Atas tengah</SelectItem>
                                        <SelectItem value="right">Kanan, sejajar nama toko</SelectItem>
                                        <SelectItem value="hidden">Tanpa logo</SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.receipt_logo_position} />
                                <Label htmlFor="company-receipt_footer" className="mt-5">
                                    Catatan struk
                                </Label>
                                <Textarea
                                    id="company-receipt_footer"
                                    className="min-h-24 resize-y"
                                    value={form.data.receipt_footer}
                                    maxLength={300}
                                    aria-invalid={Boolean(form.errors.receipt_footer)}
                                    onChange={(event) => form.setData('receipt_footer', event.target.value)}
                                />
                                <InputError message={form.errors.receipt_footer} />
                            </div>
                        </fieldset>
                        <LogoEditor
                            key={settings.version}
                            currentUrl={settings.logo_url}
                            file={form.data.logo}
                            removed={form.data.remove_logo}
                            disabled={disabled}
                            error={form.errors.logo ?? form.errors.remove_logo}
                            onEditingChange={setCropping}
                            onChange={(logo, remove_logo) => {
                                form.clearErrors('logo', 'remove_logo');
                                form.setData((data) => ({ ...data, logo, remove_logo }));
                            }}
                            onError={(message) => {
                                form.setError('logo', message);
                                toast.error(message);
                            }}
                        />
                    </div>
                    <InputError message={form.errors.version ?? (form.errors as Record<string, string>).settings} />
                    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--app-border)] py-4">
                        <div className="text-muted-foreground flex items-center gap-2 text-sm">
                            <CheckCircle2 className={form.isDirty ? 'size-4 text-amber-600' : 'size-4 text-emerald-600'} />
                            {form.isDirty ? 'Perubahan belum disimpan' : 'Pengaturan tersimpan'}
                        </div>
                        {editable && (
                            <Button type="submit" disabled={form.processing || cropping}>
                                {form.processing ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}Simpan pengaturan
                            </Button>
                        )}
                    </footer>
                </form>
            </section>
        </AppLayout>
    );
}
