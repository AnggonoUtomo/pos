import { useEffect, useRef, useState } from 'react';
import { canSearchCatalog, catalogSearchDelay } from '../lib/catalog-search';
import { posRequest } from '../lib/request';
import type { CatalogResult } from '../types';

export function useCatalog(warehouseId: string, customerId: string, query: string, page: number, version: number, categoryId = '', brandId = '') {
    const [snapshot, setSnapshot] = useState<{ context: string; result: CatalogResult } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const previousSearch = useRef('');
    const search = query.trim();
    const context = JSON.stringify([warehouseId, customerId, categoryId, brandId, version]);
    useEffect(() => {
        const controller = new AbortController();
        const changed = previousSearch.current !== search;
        previousSearch.current = search;
        setError('');
        if (!warehouseId || !customerId || !canSearchCatalog(search)) {
            setSnapshot(null);
            setLoading(false);
            return () => controller.abort();
        }
        setLoading(true);
        const timer = setTimeout(
            () => {
                const params = new URLSearchParams({ warehouse_id: warehouseId, customer_id: customerId, search, page: String(page) });
                if (categoryId) params.set('category_id', categoryId);
                if (brandId) params.set('brand_id', brandId);
                posRequest<CatalogResult>(route('pos.catalog') + '?' + params.toString(), controller.signal)
                    .then((data) => {
                        if (!controller.signal.aborted) setSnapshot({ context, result: data });
                    })
                    .catch((error: Error) => {
                        if (!controller.signal.aborted) setError(error.message);
                    })
                    .finally(() => {
                        if (!controller.signal.aborted) setLoading(false);
                    });
            },
            changed && search !== '' ? catalogSearchDelay : 0,
        );
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [warehouseId, customerId, search, page, categoryId, brandId, context]);
    const result = canSearchCatalog(search) && snapshot?.context === context ? snapshot.result : null;
    return { result, loading, error };
}
