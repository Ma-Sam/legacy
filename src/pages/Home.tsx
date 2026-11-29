import { useRef, useState } from 'react';
import { MagneticButton, MagneticLink } from '../experience/Magnetic';
import { ImageReveal, LiquidDistortion, Marquee, MaskedText, NoiseOverlay, ParallaxImage, RGBShift, ScrambleText, SplitTextAnimation, TextReveal } from '../experience/Effects';
import { useStoryMotion } from '../experience/MotionEngine';
import { useExperience } from '../experience/context';
import { ProductViewer } from '../experience/WebGL';
import { products } from '../data/products';
import ProductCard from '../components/products/ProductCard';
import { useLanguage } from '../context/LanguageContext';

const assets = import.meta.env.BASE_URL;
const campaign = assets + 'campaign.webp';
const small = assets + 'campaign-small.webp';
const streetwearAlt = 'Streetwear editorial in a concrete parking structure';
const looks = [
  { name: 'Heavy layers', category: 'shirts', tag: 'The outer layer', className: 'look-close' },
  { name: 'Tailored movement', category: 'pants', tag: 'The base layer', className: 'look-wide' },
  { name: 'Finishing details', category: 'accessories', tag: 'The final layer', className: 'look-detail' },
];

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const { play, reduced } = useExperience();
  const { t } = useLanguage();
  const [look, setLook] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const current = looks[look];
  useStoryMotion(root);

  return <div className="legacy-home" ref={root}>
    <div className="story-progress" data-story-progress aria-hidden="true" />
    <section className="legacy-hero">
      <picture className="hero-photo">
        <source media="(max-width: 760px)" srcSet={small} />
        <img src={campaign} alt={streetwearAlt} fetchPriority="high" width="1536" height="1024" />
      </picture>
      <NoiseOverlay />
      <div className="hero-inner">
        <p className="eyebrow">Independent streetwear <span> / </span> Drop 01</p>
        <h1><MaskedText>Don’t follow trends.</MaskedText><MaskedText>Leave a legacy.</MaskedText></h1>
        <MagneticLink to="/shop" className="legacy-cta light" cursor="SHOP" arrow>{t('home.shopCollection')}</MagneticLink>
      </div>
      <div className="hero-studio"><ProductViewer compact ambient fallback={null} /></div>
      <div className="hero-bottom"><span>LEGACY / CAMPAIGN 01</span><a href="#manifesto" data-cursor="EXPLORE">Scroll to explore <span aria-hidden="true">↓</span></a></div>
    </section>

    <section id="manifesto" className="story-section manifesto">
      <p className="eyebrow"><ScrambleText text="The LEGACY manifesto" /></p>
      <h2><SplitTextAnimation text="Built to leave a mark." /></h2>
      <p>Heavy silhouettes. Clean lines. A uniform for the shape of your own life.</p>
    </section>
    <Marquee text="WEAR YOUR LEGACY" />

    <section className="story-section collection">
      <div>
        <p className="eyebrow">Featured collection</p>
        <h2><TextReveal>After hours.</TextReveal></h2>
        <p>Oversized layers, pared-back staples, and streetwear in black, white, and everything in between.</p>
        <MagneticLink className="legacy-cta" to="/shop" cursor="SHOP" arrow>Explore the collection</MagneticLink>
      </div>
      <ImageReveal><ParallaxImage src={small} alt={streetwearAlt} loading="lazy" width="780" height="520" /></ImageReveal>
    </section>

    <section className="story-section lookbook">
      <div className="lookbook-title"><p className="eyebrow">Editorial lookbook</p><h2>In the frame.</h2></div>
      <div className="lookbook-content">
        <div className={`lookbook-frame ${current.className}`}>
          <RGBShift src={campaign} alt={streetwearAlt} loading="lazy" width="1536" height="1024" />
        </div>
        <div className="lookbook-notes">
          {looks.map((item, index) => <button key={item.name} type="button" aria-pressed={index === look}
            onClick={() => { setLook(index); play('collection'); }}>{item.name}</button>)}
          <p>{current.tag}</p>
          <MagneticLink to={`/shop?category=${current.category}`} className="legacy-cta light" cursor="SHOP" arrow>Shop this edit</MagneticLink>
        </div>
      </div>
    </section>

    <section className="story-section gallery">
      <div className="section-heading"><div><p className="eyebrow">Collection gallery</p><h2>Find your layer.</h2></div>
        <div className="gallery-controls">
          <MagneticButton aria-label="Previous categories" cursor="BACK" onClick={() => strip.current?.scrollBy({ left: -strip.current.clientWidth * 0.65, behavior: reduced ? 'instant' : 'smooth' })}>←</MagneticButton>
          <MagneticButton aria-label="Next categories" cursor="EXPLORE" onClick={() => strip.current?.scrollBy({ left: strip.current.clientWidth * 0.65, behavior: reduced ? 'instant' : 'smooth' })}>→</MagneticButton>
        </div>
      </div>
      <div className="gallery-track" ref={strip} data-lenis-prevent>
        {['shirts', 'pants', 'shoes', 'accessories'].map((category, index) => <MagneticLink
          key={category} to={`/shop?category=${category}`} className={`gallery-card gallery-card-${index}`} cursor="SHOP">
          {t(`category.${category}`)} <span aria-hidden="true">↗</span>
        </MagneticLink>)}
      </div>
    </section>

    <section className="story-section featured">
      <div className="section-heading"><div><p className="eyebrow">From the collection</p><h2>In rotation.</h2></div>
        <MagneticLink to="/shop" cursor="SHOP" className="legacy-cta" arrow>View all</MagneticLink></div>
      <div className="featured-grid">
        {[products[0], products[4], products[8], products[12]].map((product, index) => <div key={product.id} data-reveal><ProductCard product={product} index={index} /></div>)}
      </div>
    </section>

    <section className="story-section showcase">
      <div><p className="eyebrow">Interactive 3D showcase</p><h2><TextReveal>Study in form.</TextReveal></h2><p>Drag the sample to explore volume and silhouette.</p></div>
      <ProductViewer ambient fallback={<img src={small} alt={streetwearAlt} loading="lazy" width="780" height="520" />} />
    </section>

    <section className="story-section manifesto philosophy">
      <p className="eyebrow">Our philosophy</p><h2><SplitTextAnimation text="Make it yours." /></h2>
      <p>We design around shape, weight, and the way a piece moves. The rest is up to you.</p>
    </section>

    <section className="story-section latest">
      <LiquidDistortion><img src={campaign} alt={streetwearAlt} loading="lazy" width="1536" height="1024" /></LiquidDistortion>
      <div><p className="eyebrow">Latest drop</p><h2>After hours.</h2><MagneticLink to="/shop" cursor="SHOP" className="legacy-cta light" arrow>Shop the drop</MagneticLink></div>
    </section>

    <section className="story-section newsletter">
      <div><p className="eyebrow">{t('home.joinCommunity')}</p><h2>First in line.</h2></div>
      <form onSubmit={(event) => { event.preventDefault(); setSubscribed(true); play('success'); }}>
        <label htmlFor="drop-email">{t('home.enterEmail')}</label>
        <div><input id="drop-email" type="email" autoComplete="email" placeholder="you@example.com" required />
          <MagneticButton className="legacy-cta" type="submit" arrow>{t('home.subscribe')}</MagneticButton></div>
        <p role="status">{subscribed ? 'Demo signup complete. No email was sent.' : 'Demo newsletter signup'}</p>
      </form>
    </section>
  </div>;
}
