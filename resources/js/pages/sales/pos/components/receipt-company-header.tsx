import type { CompanyBranding } from '@/types';
import { useState } from 'react';

export function ReceiptCompanyHeader({
    company,
    branding,
}: {
    company: { name: string; address: string; phone: string };
    branding?: CompanyBranding;
}) {
    const [failed, setFailed] = useState<string | null>(null);
    const logo = branding?.logo_url;
    const visible = Boolean(logo && logo !== failed && branding?.receipt_logo_position !== 'hidden');
    return (
        <header className="receipt-company-header" data-position={visible ? (branding?.receipt_logo_position ?? 'left') : 'hidden'}>
            {visible && logo && (
                <img
                    src={logo}
                    alt="Logo toko"
                    className="receipt-company-logo"
                    width={48}
                    height={48}
                    decoding="async"
                    onError={() => setFailed(logo)}
                />
            )}
            <div className="receipt-company-identity space-y-1">
                <h2 className="receipt-company-name text-lg font-semibold">{company.name}</h2>
                {company.address && <p className="text-xs break-words">{company.address}</p>}
                {company.phone && <p className="text-xs break-words">{company.phone}</p>}
            </div>
        </header>
    );
}
