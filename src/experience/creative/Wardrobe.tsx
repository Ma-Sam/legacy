import { useState } from 'react';
import { products } from '../../data/products';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { MagneticButton, MagneticLink } from '../Magnetic';
import { ProductViewer } from '../WebGL';
import { useExperience } from '../context';

const looks = [products[0], products[1], products[2]];

export function Wardrobe({ fallback }: { fallback: string }) {
  const [selected, select] = useState(0);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');
  const { addItem } = useCart();
  const { t } = useLanguage();
  const { play } = useExperience();
  const product = looks[selected];
  const size = sizes[product.id] ?? (product.sizes.length === 1 ? product.sizes[0] : '');
  const choose = (index: number) => {
    select(index);
    setStatus('');
    play('product');
  };
  return <div className="wardrobe">
    <ProductViewer auto ambient rack={{ selected, models: looks.map(({ modelUrl }) => modelUrl), onSelect: choose }}
      fallback={<img src={fallback} alt="Campaign garment silhouette" loading="lazy" width="780" height="520" />} />
    <div className="wardrobe-tabs" role="group" aria-label="Wardrobe garments">
      {looks.map((item, index) => <button type="button" key={item.id} aria-pressed={selected === index}
        data-cursor="ROTATE" onClick={() => choose(index)}>{String(index + 1).padStart(2, '0')} {item.name}</button>)}
    </div>
    <form className="wardrobe-actions" onSubmit={(event) => {
      event.preventDefault();
      if (!size) return;
      addItem(product, size);
      play('add');
      setStatus(t('product.addedToCart'));
    }}>
      <strong>{product.name}</strong>
      <span>${product.price.toFixed(2)}</span>
      <label>{t('product.selectSize')} <select value={size} required onChange={(event) => {
        setSizes({ ...sizes, [product.id]: event.target.value }); setStatus('');
      }}>
        <option value="" disabled>—</option>
        {product.sizes.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      <MagneticButton type="submit" cursor="ADD" className="legacy-cta light">{t('product.addToCart')}</MagneticButton>
      <MagneticLink to={`/product/${product.id}`} cursor="VIEW" className="wardrobe-detail">Product details</MagneticLink>
      <span role="status">{status}</span>
    </form>
  </div>;
}
