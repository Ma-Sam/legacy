import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandMark } from '../../experience/BrandMark';
import { MagneticButton, MagneticLink } from '../../experience/Magnetic';
import { MuteControl } from '../../experience/ExperienceControls';
import { useExperience } from '../../experience/context';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const preview = import.meta.env.BASE_URL + 'campaign-small.webp';

function sameTab(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export default function Navbar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(0);
  const { reduced, play } = useExperience();
  const location = useLocation();
  const { items } = useCart();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const links = [
    ['/', t('nav.home')], ['/shop', t('nav.shop')], ['/#collections', 'Collections'],
    ['/#lookbook', 'Lookbook'], ['/#about', 'About LEGACY'], ['/cart', t('nav.cart')],
    ['/auth', user ? user.name : t('nav.signIn')],
  ];

  const [atEntrance, setAtEntrance] = useState(true);
  useEffect(() => {
    const update = () => setAtEntrance(window.scrollY < 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const close = (immediate = false) => {
    if (!dialog.current?.open || (closing && !immediate)) return;
    play('menu-close');
    const finish = () => {
      dialog.current?.close();
      setOpen(false);
      setClosing(false);
      if (!immediate) opener.current?.focus();
    };
    clearTimeout(timer.current);
    if (immediate || reduced) finish();
    else {
      setClosing(true);
      timer.current = window.setTimeout(finish, 300);
    }
  };

  useEffect(() => {
    const closeOnHistory = () => {
      clearTimeout(timer.current);
      dialog.current?.close();
    };
    window.addEventListener('popstate', closeOnHistory);
    return () => window.removeEventListener('popstate', closeOnHistory);
  }, []);

  return <>
    <nav aria-label="Primary navigation" data-entrance={location.pathname === '/' && atEntrance} className="fixed top-0 left-0 right-0 z-50 legacy-nav phase-nav">
      <Link to="/" aria-label="LEGACY home"><BrandMark /></Link>
      <MagneticLink to="/shop" className="phase-shop" cursor="SHOP" data-cursor-preview={preview}>{t('nav.shop')}</MagneticLink>
      <div className="phase-nav-controls">
        <MuteControl />
        <button type="button" aria-label={language === 'sk' ? 'Switch to English' : 'Switch to Slovak'} onClick={() => setLanguage(language === 'sk' ? 'en' : 'sk')}>{language.toUpperCase()}</button>
        <Link to="/cart" aria-label={`${t('nav.cart')} (${count})`}>{t('nav.cart')} ({count})</Link>
        <button ref={opener} type="button" data-cursor="EXPLORE" aria-expanded={open} aria-controls="full-navigation" onClick={() => {
          dialog.current?.showModal();
          setActive(0);
          setOpen(true);
          play('menu-open');
        }}>Menu <span aria-hidden="true">+</span></button>
      </div>
    </nav>
    <dialog id="full-navigation" ref={dialog} className="full-navigation" aria-label="LEGACY menu"
      data-closing={closing} data-lenis-prevent data-cursor-surface
      onClose={() => { setOpen(false); setClosing(false); }}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="full-menu-head">
        <Link to="/" aria-label="LEGACY home" onClick={(event) => { if (sameTab(event)) close(true); }}><BrandMark /></Link>
        <MagneticButton cursor="CLOSE" autoFocus onClick={() => close()}>Close <span aria-hidden="true">×</span></MagneticButton>
      </div>
      <div className="full-menu-grid">
        <nav aria-label="Storefront destinations">
          {links.map(([to, label], index) => <MagneticLink key={to} className="full-menu-link"
            style={{ '--menu-order': index } as React.CSSProperties} to={to}
            cursor={to === '/shop' ? 'SHOP' : 'VIEW'} aria-current={location.pathname + location.hash === to ? 'page' : undefined}
            onFocus={() => setActive(index)} onPointerEnter={() => setActive(index)}
            onClick={(event) => { if (sameTab(event)) close(true); }}>
            <small aria-hidden="true">{String(index + 1).padStart(2, '0')}</small> {label}
          </MagneticLink>)}
          {user && <button className="full-menu-logout" onClick={() => { logout(); close(); }}>{t('nav.signOut')}</button>}
        </nav>
        {open && <figure className="full-menu-preview" aria-hidden="true" data-preview={active}>
          <img src={preview} alt="" width="780" height="520" />
          <figcaption>{links[active][1]}</figcaption>
        </figure>}
      </div>
    </dialog>
  </>;
}
