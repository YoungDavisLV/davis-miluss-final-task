import type { Product } from './shopApiClient';

const includes = (text: string, keyword: string): boolean =>
    text.toLowerCase().includes(keyword.toLowerCase());

export const matchesName = (product: Product, keyword: string): boolean =>
    includes(product.name, keyword);

export const matchesNameOrCategory = (product: Product, keyword: string): boolean =>
    matchesName(product, keyword) || includes(product.category.category, keyword);
