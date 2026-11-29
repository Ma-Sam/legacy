import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useState } from 'react';
import { MagneticButton } from '../../experience/Magnetic';
import { useExperience } from '../../experience/context';
import ProductArt from './ProductArt';
import { useLanguage } from '../../context/LanguageContext';

export default function ProductCard({ product }: { product: Product; index?: number }) {
  const { addItem } = useCart();
  const { play } = useExperience();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const add = (size: string) => {
    addItem(product, size);
    play('add');
    setAdded((count) => count + 1);
  };
  return <article className="legacy-product">
    <Link to={`/product/${product.id}`} data-cursor="VIEW">
      <ProductArt product={product} />
      <div className="product-title"><h3>{product.name}</h3><span>${product.price.toFixed(2)}</span></div>
      <p>{t(`category.${product.category}`)}</p>
    </Link>
    <MagneticButton className="product-quick" cursor="ADD TO BAG" aria-expanded={product.sizes.length > 1 ? open : undefined}
      onClick={() => product.sizes.length === 1 ? add(product.sizes[0]) : setOpen(!open)}>
      {open ? t('product.selectSize') : t('product.addToCart')}
    </MagneticButton>
    {open && <div className="product-sizes" role="group" aria-label={t('product.selectSize')}>
      {product.sizes.map((size) => <button key={size} type="button" data-cursor="ADD TO BAG" onClick={() => add(size)}>{size}</button>)}
    </div>}
    <p className="product-status" role="status">{added > 0 && `${t('product.addedToCart')} (${added})`}</p>
  </article>;
}
