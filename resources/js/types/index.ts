import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User | null;
    roles: Record<string, boolean>;
    permissions: Record<string, boolean>;
    superSystem: boolean;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    badge?: string;
    badgeTone?: 'neutral' | 'blue' | 'emerald' | 'amber' | 'rose' | 'violet';
    comingSoon?: boolean;
    disabled?: boolean;
    permission?: string | string[];
}

export type ReceiptPaper = 'a4' | '58mm' | '80mm';

export type ReceiptLogoPosition = 'left' | 'top' | 'right' | 'hidden';
export type CompanyBranding = { logo_url: string | null; receipt_logo_position: ReceiptLogoPosition };

export interface SharedData {
    name: string;
    branding?: CompanyBranding;
    quote: { message: string; author: string };
    auth: Auth;
    printing?: { paper: ReceiptPaper } | null;
    tables?: { default_per_page: number } | null;
    hardware?: { enabled: boolean; printing_enabled: boolean } | null;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
