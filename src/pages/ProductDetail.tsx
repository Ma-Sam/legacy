import ProductArt from '../components/products/ProductArt';
import { ProductViewer } from '../experience/WebGL';
import { useExperience } from '../experience/context';
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProductById, products } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/products/ProductCard';
import { useLanguage } from '../context/LanguageContext';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  return <ProductContent key={id} id={id} />;
}

function ProductContent({ id }: { id?: string }) {
  const { t } = useLanguage();
  const { play } = useExperience();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  const product = getProductById(id || '');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAddedMessage, setShowAddedMessage] = useState(false);

  useEffect(() => {
    if (!showAddedMessage) return;
    const timer = window.setTimeout(() => setShowAddedMessage(false), 2000);
    return () => clearTimeout(timer);
  }, [showAddedMessage]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t('product.notFound')}</h1>
          <Link to="/shop" className="text-gray-600 hover:underline">
            {t('product.backToShop')}
          </Link>
        </div>
      </div>
    );
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert(t('product.selectSize'));
      return;
    }
    addItem(product, selectedSize, quantity);
    setShowAddedMessage(true);
    play('add');
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      alert(t('product.selectSize'));
      return;
    }
    addItem(product, selectedSize, quantity);
    play('add');
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-black">{t('nav.home')}</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-black">{t('nav.shop')}</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-black capitalize">
            {t(`category.${product.category}`)}
          </Link>
          <span>/</span>
          <span className="text-black">{product.name}</span>
        </nav>
      </div>

      {/* Product Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ProductViewer model={product.modelUrl} fallback={<ProductArt product={product} view={selectedImage} />} />

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)} aria-label={`View ${index + 1}`} aria-pressed={selectedImage === index}
                  className={`aspect-square bg-gray-50 border rounded-lg flex items-center justify-center transition-colors ${
                    selectedImage === index
                      ? 'border-black'
                      : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <span>{index + 1}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:py-8"
          >
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">
              {product.category}
            </p>
            <h1 className="product-showroom-title mb-4">
              {product.name}
            </h1>
            <p className="text-2xl font-medium mb-6">
              ${product.price.toFixed(2)}
            </p>

            <p className="text-gray-600 leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium">{t('product.size')}</label>
                <button className="text-sm text-gray-500 hover:text-black underline">
                  {t('product.sizeGuide')}
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                    className={`min-w-[3rem] px-4 py-3 border text-sm font-medium transition-colors ${
                      selectedSize === size
                        ? 'bg-black text-white border-black'
                        : 'border-gray-300 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <label className="text-sm font-medium block mb-3">{t('product.quantity')}</label>
              <div className="flex items-center border border-gray-300 w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-gray-100 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="px-6 py-3 text-center min-w-[3rem] font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 hover:bg-gray-100 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Add to Cart / Buy Now */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleAddToCart} data-cursor="ADD TO BAG"
                className="flex-1 py-4 px-8 border border-black text-black font-medium hover:bg-black hover:text-white transition-colors relative"
              >
                {showAddedMessage ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {t('product.addedToCart')}
                  </span>
                ) : (
                  t('product.addToCart')
                )}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 py-4 px-8 bg-black text-white font-medium hover:bg-gray-800 transition-colors"
              >
                {t('product.buyNow')}
              </button>
            </div>

            {/* Product Details */}
            <div className="border-t border-gray-200 pt-8 space-y-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                <div>
                  <p className="text-sm font-medium">{t('product.freeShipping')}</p>
                  <p className="text-sm text-gray-500">{t('product.freeShippingNote')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <div>
                  <p className="text-sm font-medium">{t('product.easyReturns')}</p>
                  <p className="text-sm text-gray-500">{t('product.returnPolicy')}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="bg-gray-50 py-16 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight mb-8">
              {t('product.youMayAlsoLike')}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct, index) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  index={index}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
