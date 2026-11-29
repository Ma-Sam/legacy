import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { MagneticButton, MagneticLink } from '../experience/Magnetic';
import { ImageReveal, AnimatedMarquee, LiquidDistortion, MaskedText, NoiseOverlay, RGBShift, ScrambleText, TextReveal } from '../experience/Effects';
import { HorizontalGallery, ImageSequence, KineticTypography, MotionBlur, PinnedSection, ScrollProgress } from '../experience/StoryPrimitives';
import { useStoryMotion } from '../experience/MotionEngine';
import { useExperience } from '../experience/context';
import { ProductViewer } from '../experience/WebGL';
import { BrandMark } from '../experience/BrandMark';
import { products } from '../data/products';
import ProductArt from '../components/products/ProductArt';
import ProductCard from '../components/products/ProductCard';
import { useLanguage } from '../context/LanguageContext';

const assetBase = import.meta.env.BASE_URL;
const campaign = assetBase + 'campaign.webp';
const small = assetBase + 'campaign-small.webp';
const editorialAlt = 'Monochrome streetwear campaign in a concrete parking structure';
const featured = [products[0], products[4], products[8], products[12]];
const looks = [
  { title: 'Heavy layers', focus: '76% 35%', product: products[0], x: '65%', y: '57%' },
  { title: 'Tailored movement', focus: '62% 50%', product: products[4], x: '62%', y: '72%' },
  { title: 'Finishing details', focus: '90% 58%', product: products[12], x: '74%', y: '49%' },
];
const sequence = looks.map(({ focus, title }) => ({ src: campaign, alt: `${editorialAlt}, ${title} crop`, focus }));

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const { play, pointer, reduced } = useExperience();
  const { t } = useLanguage();
  const [look, setLook] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const current = looks[look];
  useStoryMotion(root);

  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);

  const aimLight = (event: PointerEvent<HTMLElement>) => {
    if (reduced || !pointer || event.pointerType === 'touch') return;
    const target = event.currentTarget;
    const bounds = target.getBoundingClientRect();
    target.style.setProperty('--light-x', `${(event.clientX - bounds.left) / bounds.width * 100}%`);
    target.style.setProperty('--light-y', `${(event.clientY - bounds.top) / bounds.height * 100}%`);
  };

  return <div className="legacy-home phase-home" ref={root} data-visible={visible}>
    <ScrollProgress />
    <section className="legacy-hero phase-entrance" id="entrance" onPointerMove={aimLight}>
      <picture className="hero-photo"><source media="(max-width: 760px)" srcSet={small} />
        <img src={campaign} alt={editorialAlt} fetchPriority="high" width="1536" height="1024" data-parallax />
      </picture>
      <div className="hero-light" aria-hidden="true" /><NoiseOverlay />
      <div className="hero-inner">
        <p className="eyebrow">Independent streetwear / Drop 01</p>
        <h1><MaskedText><BrandMark /></MaskedText></h1>
        <MagneticLink to="/shop" className="legacy-cta light" cursor="SHOP" arrow>{t('home.shopCollection')}</MagneticLink>
      </div>
      <div className="hero-bottom"><span>Campaign 01 / After Hours</span><MagneticLink to="/#manifesto" cursor="EXPLORE">Scroll to explore <span aria-hidden="true">↓</span></MagneticLink></div>
    </section>

    <section id="manifesto" className="story-section manifesto phase-manifesto">
      <p className="eyebrow"><ScrambleText text="The manifesto" /></p>
      <h2><KineticTypography lines={["Don't follow trends.", 'Leave a legacy.']} /></h2>
      <p>Heavy silhouettes. Clean lines. A uniform for the shape of your own life.</p>
    </section>

    <PinnedSection id="collections">
      <p className="eyebrow">The collection</p><h2><TextReveal>Find your layer.</TextReveal></h2>
      <HorizontalGallery>
        {featured.map((product, index) => <MagneticLink key={product.id} to={`/shop?category=${product.category}`}
          className="phase-gallery-card" cursor="SHOP">
          <div className={`gallery-image gallery-crop-${index}`}>
            {index === 0 ? <img src={small} alt={editorialAlt} loading="lazy" width="780" height="520" /> : <ProductArt product={product} />}
          </div>
          <span className="gallery-caption"><small>{String(index + 1).padStart(2, '0')}</small>{t(`category.${product.category}`)} <span aria-hidden="true">↗</span></span>
        </MagneticLink>)}
      </HorizontalGallery>
    </PinnedSection>

    <section className="story-section phase-details" id="details">
      <div><p className="eyebrow">The details / Campaign study</p><h2><TextReveal>Form in focus.</TextReveal></h2>
        <p>A closer crop of the campaign silhouette. Fabric, stitching, and construction photography will accompany the official product imagery.</p></div>
      <ImageReveal><MotionBlur><div className="detail-crop"><img src={campaign} alt="Campaign image cropped to show the jacket silhouette" loading="lazy" width="1536" height="1024" data-zoom /></div></MotionBlur></ImageReveal>
    </section>

    <section className="story-section showcase" id="motion">
      <div><p className="eyebrow">The motion / 3D study</p><h2><TextReveal>Study in form.</TextReveal></h2><p>Drag the sample to explore volume and silhouette.</p></div>
      <ProductViewer ambient auto fallback={<img src={small} alt={editorialAlt} loading="lazy" width="780" height="520" />} />
    </section>

    <section className="story-section lookbook" id="lookbook">
      <div className="lookbook-title"><p className="eyebrow">The lookbook</p><h2><TextReveal>In the frame.</TextReveal></h2></div>
      <div className="lookbook-content">
        <div className="lookbook-frame phase-lookbook-image">
          <ImageSequence images={sequence} current={look} />
          <div className="lookbook-light" aria-hidden="true"><RGBShift src={small} alt="" loading="lazy" /></div>
          <MagneticLink className="lookbook-hotspot" to={`/product/${current.product.id}`} cursor="VIEW"
            aria-label={`View related catalog item: ${current.product.name}`} style={{ left: current.x, top: current.y }}>+</MagneticLink>
        </div>
        <div className="lookbook-notes">
          {looks.map((item, index) => <button key={item.title} type="button" aria-pressed={index === look}
            onClick={() => { setLook(index); play('product'); }}>{item.title}</button>)}
          <p>Campaign edit. Discover related catalog pieces.</p>
          <MagneticLink to={`/product/${current.product.id}`} className="legacy-cta light" cursor="VIEW" arrow>{current.product.name}</MagneticLink>
        </div>
      </div>
    </section>

    <section className="story-section featured" id="drop">
      <div className="section-heading"><div><p className="eyebrow">Drop 01 / After Hours</p><h2><TextReveal>In rotation.</TextReveal></h2></div>
        <MagneticLink to="/shop" cursor="SHOP" className="legacy-cta" arrow>View all</MagneticLink></div>
      <div className="featured-grid">
        {featured.map((product, index) => <div key={product.id} data-reveal><ProductCard product={product} index={index} /></div>)}
      </div>
    </section>

    <section className="story-section manifesto philosophy phase-philosophy" id="about">
      <NoiseOverlay /><p className="eyebrow">The philosophy</p>
      <h2><KineticTypography lines={['Built to leave', 'a mark.']} /></h2>
      <p>We design around shape, weight, and the way a piece moves. The rest is up to you.</p>
      <AnimatedMarquee text="WEAR YOUR LEGACY" />
    </section>

    <section className="story-section latest" id="store">
      <LiquidDistortion><img src={campaign} alt={editorialAlt} loading="lazy" width="1536" height="1024" /></LiquidDistortion>
      <div><p className="eyebrow">The store</p><h2><TextReveal>Make it yours.</TextReveal></h2>
        <MagneticLink to="/shop" cursor="SHOP" className="legacy-cta light" arrow>Shop the collection</MagneticLink></div>
    </section>

    <section className="story-section newsletter phase-final" id="final-frame">
      <div><p className="eyebrow">The final frame</p><h2>First in line.</h2>
        <MagneticButton className="phase-top" cursor="PREVIOUS" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}>Back to top ↑</MagneticButton></div>
      <form onSubmit={(event) => { event.preventDefault(); setSubscribed(true); play('success'); }}>
        <label htmlFor="drop-email">{t('home.enterEmail')}</label>
        <div><input id="drop-email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <MagneticButton className="legacy-cta" type="submit" arrow>{t('home.subscribe')}</MagneticButton></div>
        <p role="status">{subscribed ? 'Demo signup complete. No email was sent.' : 'Demo newsletter signup'}</p>
      </form>
      <div className="final-brand"><MaskedText><BrandMark /></MaskedText></div>
    </section>
  </div>;
}
