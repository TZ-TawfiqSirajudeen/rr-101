export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const img = (src: string, w = 400) => src ? `${src}${src.includes('?') ? '&' : '?'}width=${w}` : '';
