import type { Product } from '../../types';

const outlines = {
  shirts: 'M31 23 42 17Q50 30 58 17L69 23 87 40 75 52 68 44 69 84H31L32 44 25 52 13 40Z',
  pants: 'M31 16H69L76 86 56 88 50 47 44 88 24 86Z',
  shoes: 'M19 59 28 45 39 49 53 61 71 61Q86 63 86 74V79H17Q12 69 19 59Z',
  accessories: 'M25 58Q26 30 50 29Q72 29 77 57L91 64Q96 72 78 74L36 70 23 65Z',
};

export default function ProductArt({ product, view = 0 }: { product: Product; view?: number }) {
  const source = product.images[view];
  if (source && source !== 'placeholder') {
    return <img className="product-art" src={source} alt={`${product.name}, view ${view + 1}`} loading="lazy" />;
  }
  return <div className={`product-art product-art-${view % 3}`} role="img" aria-label={`${product.name}, illustrative category preview`}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={outlines[product.category]} /></svg>
    <span aria-hidden="true">Illustrative preview</span>
  </div>;
}
