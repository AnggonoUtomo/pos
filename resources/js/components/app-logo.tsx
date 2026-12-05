import { APP_NAME } from '@/lib/app-brand';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo({ stacked = false, label = APP_NAME }: { stacked?: boolean; label?: string }) {
    return (
        <>
            <div
                className={
                    stacked
                        ? 'text-primary flex h-20 w-40 shrink-0 items-center justify-center group-data-[collapsible=icon]:size-10'
                        : 'bg-primary-solid text-primary-solid-foreground flex aspect-square size-9 shrink-0 items-center justify-center rounded-lg'
                }
            >
                <AppLogoIcon className={stacked ? 'size-full fill-current' : 'size-6 fill-current'} />
            </div>
            <div className={stacked ? 'w-full text-center text-sm group-data-[collapsible=icon]:hidden' : 'ml-1 grid flex-1 text-left text-sm'}>
                <span className="mb-0.5 truncate text-base leading-none font-semibold">{label}</span>
            </div>
        </>
    );
}
