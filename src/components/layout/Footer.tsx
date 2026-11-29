import { BrandMark } from '../../experience/BrandMark';
import { MagneticLink } from '../../experience/Magnetic';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return <footer className="legacy-footer">
    <div><MagneticLink to="/" aria-label="LEGACY home"><BrandMark /></MagneticLink>
      <nav aria-label="Footer">
        <MagneticLink to="/shop" cursor="SHOP">{t('nav.shop')}</MagneticLink>
        <MagneticLink to="/cart">{t('nav.cart')}</MagneticLink>
        <MagneticLink to="/auth">{t('nav.signIn')}</MagneticLink>
      </nav>
    </div>
    <small>© {new Date().getFullYear()} LEGACY. {t('footer.allRightsReserved')}</small>
  </footer>;
}
