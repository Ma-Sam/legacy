import { useState } from 'react';
import { logoUrl } from './settings';

export function BrandMark() {
  const [missing, setMissing] = useState(false);
  return missing
    ? <span className="brand-name">LEGACY</span>
    : <img className="brand-mark" src={logoUrl} alt="LEGACY" onError={() => setMissing(true)} />;
}
