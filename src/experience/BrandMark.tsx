import { useState } from 'react';
import { logoUrl } from './settings';

declare const __LEGACY_HAS_MASTER__: boolean;

export function BrandMark() {
  const [missing, setMissing] = useState(false);
  return missing || !__LEGACY_HAS_MASTER__
    ? <span className="brand-name">LEGACY</span>
    : <img className="brand-mark" src={logoUrl} alt="LEGACY" onError={() => setMissing(true)} />;
}
