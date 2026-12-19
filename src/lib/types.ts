export type Variant = { id: string; title: string; option1: string | null; price: number; mrp: number; available: boolean; image: string | null };
export type Product = {
  id: string; handle: string; title: string; brand: string; category: string; type: string; tags: string[];
  price: number; mrp: number; discount: number; available: boolean;
  options: { name: string; values: string[] }[]; variants: Variant[]; images: string[];
  colorOption: string | null; published: string; rating: number; reviews: number;
};
/** Slim product for client lists/cart (no variants array bloat) */
export type Slim = Pick<Product, 'id'|'handle'|'title'|'category'|'price'|'mrp'|'discount'|'rating'|'reviews'|'tags'|'available'> & { image: string; colors: number };
export type CartLine = { key: string; productId: string; variantId: string; variantTitle: string; qty: number };
