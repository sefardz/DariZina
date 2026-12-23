import { Star, X } from 'lucide-react';
import { useState } from 'react';
import { formatDzd } from '../data/seed';
import { t } from '../data/translations';
import type { Locale, Product, Review } from '../types/darizina';

interface ProductModalProps {
  product: Product;
  locale: Locale;
  reviews: Review[];
  onClose: () => void;
  onAddToCart: (productId: string, variantId: string | undefined, qty: number) => void;
  onSubmitReview: (productId: string, authorName: string, rating: number, comment: string) => void;
}

export function ProductModal({
  product,
  locale,
  reviews,
  onClose,
  onAddToCart,
  onSubmitReview,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(product.variants[0]?.id);
  const [activeImage, setActiveImage] = useState(product.image);
  const [qty, setQty] = useState(1);
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSent, setRevSent] = useState(false);

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const unitPrice = selectedVariant?.priceOverride ?? product.salePrice ?? product.price;
  const availableStock = product.unlimitedStock
    ? 99
    : selectedVariant
    ? selectedVariant.stockQty
    : product.stockQty;
  const isOut = availableStock <= 0;

  const approvedReviews = reviews.filter((r) => r.productId === product.id && r.status === 'approved');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    onSubmitReview(product.id, revName.trim(), revRating, revComment.trim());
    setRevName('');
    setRevComment('');
    setRevSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#0D2F26]/15 bg-[#FAF8F4] p-6 lg:p-8 dark:border-[#C9A86C]/20 dark:bg-[#0B1714]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 end-4 rounded-lg p-2 text-[#52615B] hover:bg-[#0D2F26]/10 dark:text-[#A6B4AD] dark:hover:bg-[#C9A86C]/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F2EDE3] dark:bg-[#162C25]">
              <img
                src={activeImage}
                alt={product.name[locale]}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            {product.gallery.length > 1 && (
              <div className="mt-3 flex gap-3">
                {product.gallery.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`h-16 w-20 overflow-hidden rounded-md border cursor-pointer ${
                      activeImage === img
                        ? 'border-[#0D2F26] dark:border-[#C9A86C]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <p className="text-xs text-[#A5824B] dark:text-[#C9A86C]">
              {product.origin[locale]} · <span className="font-mono">{selectedVariant?.sku ?? product.sku}</span>
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
              {product.name[locale]}
            </h2>
            <div className="mt-3 flex items-baseline gap-3 dz-tabular">
              <span className="text-2xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">
                {formatDzd(unitPrice, locale)}
              </span>
              {product.salePrice && !selectedVariant?.priceOverride && (
                <span className="text-sm text-[#52615B] line-through dark:text-[#A6B4AD]">
                  {formatDzd(product.price, locale)}
                </span>
              )}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#52615B] dark:text-[#A6B4AD]">
              {product.description[locale]}
            </p>

            {product.variants.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium text-[#17211D] dark:text-[#F1EDE5]">
                  {locale === 'ar' ? 'اختر الخيار' : 'Option'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selectedVariantId === v.id
                          ? 'border-[#0D2F26] bg-[#0D2F26] text-[#FAF8F4] dark:border-[#C9A86C] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                          : 'border-[#0D2F26]/15 bg-white text-[#17211D] hover:border-[#A5824B] dark:border-[#C9A86C]/20 dark:bg-[#11221D] dark:text-[#F1EDE5]'
                      }`}
                    >
                      {v.label[locale]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-lg border border-[#0D2F26]/15 bg-white dark:border-[#C9A86C]/20 dark:bg-[#11221D]">
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  className="px-3 py-2 text-sm cursor-pointer"
                >
                  −
                </button>
                <span className="px-3 text-sm font-medium dz-tabular">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.min(availableStock, n + 1))}
                  className="px-3 py-2 text-sm cursor-pointer"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={isOut}
                onClick={() => {
                  onAddToCart(product.id, selectedVariantId, qty);
                  onClose();
                }}
                className="flex-1 rounded-lg bg-[#0D2F26] px-6 py-2.5 text-sm font-medium text-[#FAF8F4] hover:bg-[#134235] disabled:opacity-40 dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
              >
                {isOut ? t(locale, 'outOfStock') : t(locale, 'addToBag')}
              </button>
            </div>
            <p className="mt-2 text-xs text-[#52615B] dark:text-[#A6B4AD] dz-tabular">
              {isOut
                ? t(locale, 'outOfStock')
                : `${t(locale, 'inStock')} · ${availableStock} ${locale === 'ar' ? 'قطعة متوفرة' : 'unités'}`}
            </p>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-10 border-t border-[#0D2F26]/10 pt-8 dark:border-[#C9A86C]/15">
          <h3 className="font-display text-2xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
            {t(locale, 'reviews')} ({approvedReviews.length})
          </h3>

          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              {approvedReviews.length === 0 ? (
                <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
                  {locale === 'ar' ? 'لا توجد تقييمات معتمدة بعد.' : 'Aucun avis publié pour le moment.'}
                </p>
              ) : (
                approvedReviews.map((r) => (
                  <div key={r.id} className="rounded-lg border border-[#0D2F26]/10 bg-white p-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                    <div className="flex items-center justify-between text-xs text-[#52615B] dark:text-[#A6B4AD]">
                      <span className="font-medium text-[#17211D] dark:text-[#F1EDE5]">
                        {r.authorName}
                        {r.verifiedPurchase ? ` · ${t(locale, 'verifiedPurchase')}` : ''}
                      </span>
                      <span className="flex items-center gap-0.5 text-[#A5824B]">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3 w-3 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#52615B] dark:text-[#A6B4AD]">{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-lg border border-[#0D2F26]/10 bg-white p-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
              {revSent && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {locale === 'ar' ? 'تم إرسال تقييمك للمراجعة.' : 'Merci — votre avis est en attente de modération.'}
                </p>
              )}
              <input
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                required
                placeholder={t(locale, 'fullName')}
                className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm focus:border-[#A5824B] focus:outline-none dark:border-[#C9A86C]/20"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
              >
                <option value={5}>5 / 5</option>
                <option value={4}>4 / 5</option>
                <option value={3}>3 / 5</option>
                <option value={2}>2 / 5</option>
                <option value={1}>1 / 5</option>
              </select>
              <textarea
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                required
                rows={3}
                placeholder={locale === 'ar' ? 'شاركنا تجربتك...' : 'Votre retour sur cette pièce...'}
                className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm focus:border-[#A5824B] focus:outline-none dark:border-[#C9A86C]/20"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#0D2F26] px-4 py-2 text-xs font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
              >
                {t(locale, 'submitReview')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
