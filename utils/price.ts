export function parsePrice(label: string): number {
    const match = label.match(/Rs\.\s*(\d+)/);
    if (!match) throw new Error(`Not a price: "${label}"`);
    return Number(match[1]);
}
