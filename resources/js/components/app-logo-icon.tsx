import { APP_NAME } from '@/lib/app-brand';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useState, type SVGAttributes } from 'react';

export default function AppLogoIcon({ src, ...props }: SVGAttributes<SVGElement> & { src?: string | null }) {
    const { branding } = usePage<SharedData>().props;
    const logo = src === undefined ? branding?.logo_url : src;
    const [failed, setFailed] = useState<string | null>(null);
    if (logo && logo !== failed) {
        return (
            <img
                src={logo}
                alt={APP_NAME}
                decoding="async"
                className={cn('rounded-sm bg-white object-contain p-0.5', props.className)}
                width={props.width}
                height={props.height}
                style={props.style}
                onError={() => setFailed(logo)}
            />
        );
    }
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={APP_NAME}>
            <path d="M8 4h24a4 4 0 0 1 4 4v28l-4-2-4 2-4-2-4 2-4-2-4 2-4-2-4 2V8a4 4 0 0 1 4-4Z" />
            <path d="M12 11h16v3H12v-3Zm0 7h16v2H12v-2Zm0 6h8v2h-8v-2Z" fill="currentColor" opacity=".35" />
        </svg>
    );
}
