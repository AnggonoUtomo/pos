export const catalogSearchDelay = 300;
export const minimumCatalogSearchLength = 3;

export function canSearchCatalog(query: string): boolean {
    const length = Array.from(query.trim()).length;
    return length === 0 || length >= minimumCatalogSearchLength;
}
