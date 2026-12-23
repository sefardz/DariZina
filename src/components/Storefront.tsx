import { Search, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HERO_IMAGE, formatDzd } from '../data/seed';
import { t } from '../data/translations';
import type { Category, Locale, Product, StorePage, StoreSettings, ThemeMode } from '../types/darizina';
import { ZelligeBackdrop } from './ZelligeBackdrop';

interface StorefrontProps {
  locale: Locale;
  theme: ThemeMode;
  page: StorePage;
  onChangePage: (p: StorePage) => void;
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
}

export function Storefront({
  locale,
  theme,
  page,
  onChangePage,
  products,
  categories,
  settings,
  onSelectProduct,
  onQuickAdd,
}: StorefrontProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return publishedProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          p.name.fr.toLowerCase().includes(q) ||
          p.name.ar.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.shortDesc.fr.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [publishedProducts, selectedCategory, searchQuery]);

  const markImgFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  if (page === 'about' || page === 'faq' || page === 'shipping' || page === 'terms' || page === 'privacy' || page === 'contact') {
    return (
      <section className="relative mx-auto max-w-4xl px-6 py-16 lg:py-20">
        <button
          type="button"
          onClick={() => onChangePage('home')}
          className="mb-8 text-sm font-medium text-[#A5824B] hover:underline whitespace-nowrap"
        >
          {locale === 'ar' ? 'العودة إلى الرئيسية ←' : '← Retour à l’accueil'}
        </button>

        <h1 className="font-display text-4xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5] mb-6">
          {page === 'about' && t(locale, 'footerAbout')}
          {page === 'faq' && t(locale, 'footerFaq')}
          {page === 'shipping' && t(locale, 'footerShipping')}
          {page === 'terms' && t(locale, 'footerTerms')}
          {page === 'privacy' && t(locale, 'footerPrivacy')}
          {page === 'contact' && t(locale, 'footerContact')}
        </h1>

        <div className="space-y-6 text-base leading-relaxed text-[#52615B] dark:text-[#A6B4AD]">
          {page === 'about' && (
            <>
              <p>{t(locale, 'heritageBody')}</p>
              <p>
                {locale === 'ar'
                  ? 'كل طلبية تُغلف بعناية وتُشحن مع خدمة الدفع عند الاستلام إلى جميع الولايات الثمانية والخمسين.'
                  : 'Chaque pièce est emballée avec soin et expédiée en paiement à la livraison vers les 58 wilayas algériennes.'}
              </p>
            </>
          )}
          {page === 'shipping' && (
            <>
              <p>
                {locale === 'ar'
                  ? `نوفر التوصيل للمنزل أو الاستلام من المكتب (Stop-desk) عبر 58 ولاية. التوصيل مجاني ابتداءً من ${formatDzd(settings.freeShippingGlobal, locale)} للطلبات المؤهلة.`
                  : `Livraison à domicile ou en stop-desk dans les 58 wilayas. Livraison gratuite dès ${formatDzd(settings.freeShippingGlobal, locale)} selon la wilaya.`}
              </p>
              <p>
                {locale === 'ar'
                  ? 'متوسط مدة التسليم: 24 ساعة في الجزائر العاصمة، 1 إلى 3 أيام للمدن الكبرى، و3 إلى 6 أيام للولايات الجنوبية.'
                  : 'Délais indicatifs : 24h sur Alger, 1 à 3 jours dans les grandes villes du Nord, 3 à 6 jours vers le Sud.'}
              </p>
            </>
          )}
          {page === 'faq' && (
            <div className="divide-y divide-[#0D2F26]/10 dark:divide-[#C9A86C]/15">
              {[
                {
                  q: locale === 'ar' ? 'هل أحتاج إلى حساب لإتمام الطلب؟' : 'Faut-il créer un compte pour commander ?',
                  a: locale === 'ar' ? 'لا، الطلب كزائر متاح مباشرة مع الدفع عند الاستلام.' : 'Non, le paiement à la livraison en tant qu’invité ne nécessite aucune inscription.',
                },
                {
                  q: locale === 'ar' ? 'هل يمكنني فحص المنتج عند الاستلام؟' : 'Puis-je vérifier ma commande à la livraison ?',
                  a: locale === 'ar' ? 'نعم، يمكنك التأكد من سلامة الطرد ومحتواه قبل الدفع للموزع.' : 'Oui, la vérification du colis est possible avant le règlement en espèces.',
                },
                {
                  q: locale === 'ar' ? 'كيف أستخدم كود الخصم؟' : 'Comment utiliser un code promo ?',
                  a: locale === 'ar' ? 'أدخل الكود (مثل DARIZINA10) داخل السلة قبل تأكيد الطلب.' : 'Saisissez votre code (ex: DARIZINA10) dans le panier avant de confirmer la commande.',
                },
              ].map((item) => (
                <div key={item.q} className="py-5">
                  <h3 className="font-semibold text-[#17211D] dark:text-[#F1EDE5] mb-2">{item.q}</h3>
                  <p className="text-sm">{item.a}</p>
                </div>
              ))}
            </div>
          )}
          {page === 'contact' && (
            <div className="grid gap-4 sm:grid-cols-2 border border-[#0D2F26]/10 dark:border-[#C9A86C]/15 rounded-xl p-6 bg-white dark:bg-[#11221D]">
              <div>
                <p className="text-xs text-[#A5824B] mb-1">{t(locale, 'phone')}</p>
                <p className="font-mono dz-tabular text-[#17211D] dark:text-[#F1EDE5]">{settings.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#A5824B] mb-1">Email</p>
                <p className="text-[#17211D] dark:text-[#F1EDE5]">{settings.email}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#A5824B] mb-1">{t(locale, 'address')}</p>
                <p className="text-[#17211D] dark:text-[#F1EDE5]">{settings.address[locale]}</p>
              </div>
            </div>
          )}
          {(page === 'terms' || page === 'privacy') && (
            <p>
              {locale === 'ar'
                ? 'تُحفظ بيانات التوصيل فقط لغرض معالجة الطلبات والشحن داخل الجزائر، ولا تتم مشاركتها مع أي جهة إعلانية خارجية. يلتزم كل تثبيت مستقل من منصة داري زينة بقواعد حماية البيانات المحلية.'
                : 'Les données de livraison sont collectées exclusivement pour traiter et expédier vos commandes en Algérie. Chaque installation indépendante de DariZina conserve sa propre base MySQL isolée.'}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <div>
      {/* Hero Showcase (Only on Home) */}
      {page === 'home' && (
        <section className="relative overflow-hidden border-b border-[#0D2F26]/10 dark:border-[#C9A86C]/15">
          <ZelligeBackdrop
            settings={settings.zellige}
            enabledForSection={settings.zellige.heroEnabled}
            dark={theme === 'dark'}
          />
          <div className="relative mx-auto max-w-7xl px-6 py-12 lg:py-20">
            <div className="grid items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-5">
                <p className="mb-4 text-xs font-medium tracking-wide text-[#A5824B] dark:text-[#C9A86C]">
                  {t(locale, 'codBanner')}
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.12] font-semibold text-[#0D2F26] dark:text-[#F1EDE5] text-balance">
                  {settings.heroTitle[locale]}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52615B] dark:text-[#A6B4AD]">
                  {settings.heroSubtitle[locale]}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('featured-collection');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="rounded-lg bg-[#0D2F26] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#134235] dark:bg-[#C9A86C] dark:text-[#0B1714] dark:hover:bg-[#d8bb82] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t(locale, 'explore')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePage('track')}
                    className="rounded-lg border border-[#0D2F26]/20 px-5 py-3 text-sm font-medium text-[#0D2F26] transition-colors hover:bg-[#0D2F26]/5 dark:border-[#C9A86C]/30 dark:text-[#F1EDE5] dark:hover:bg-[#C9A86C]/10 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t(locale, 'trackTitle')}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative h-full min-h-[300px] lg:min-h-[440px] overflow-hidden rounded-xl bg-[#E7DFD0] dark:bg-[#162C25]">
                  {!failedImages['hero'] ? (
                    <img
                      src={HERO_IMAGE}
                      alt={settings.heroTitle[locale]}
                      referrerPolicy="no-referrer"
                      onError={() => markImgFailed('hero')}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-10 text-center text-[#0D2F26] dark:text-[#C9A86C]">
                      <span className="font-display text-3xl">DariZina</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 to-transparent" />
                  <p className="absolute bottom-4 start-5 text-xs text-white/90">
                    {locale === 'ar' ? 'الجزائر · قسنطينة · تلمسان' : 'Alger · Constantine · Tlemcen'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Collection & Filterable Catalog */}
      <section id="featured-collection" className="relative mx-auto max-w-7xl px-6 py-16 lg:py-20">
        <ZelligeBackdrop
          settings={settings.zellige}
          enabledForSection={settings.zellige.featuredEnabled}
          dark={theme === 'dark'}
        />
        <div className="relative">
          <div className="flex flex-col gap-6 border-b border-[#0D2F26]/10 pb-8 dark:border-[#C9A86C]/15 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5] lg:text-4xl">
                {t(locale, 'featuredTitle')}
              </h2>
              <p className="mt-2 text-sm text-[#52615B] dark:text-[#A6B4AD]">
                {t(locale, 'featuredSubtitle')}
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#52615B] dark:text-[#A6B4AD]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(locale, 'searchPlaceholder')}
                className="w-full rounded-lg border border-[#0D2F26]/15 bg-white py-2.5 ps-10 pe-4 text-sm text-[#17211D] placeholder:text-[#52615B]/70 focus:border-[#A5824B] focus:outline-none dark:border-[#C9A86C]/20 dark:bg-[#11221D] dark:text-[#F1EDE5]"
              />
            </div>
          </div>

          {/* Interactive Category Segmented Filter */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                  : 'bg-[#F2EDE3] text-[#17211D] hover:bg-[#E7DFD0] dark:bg-[#162C25] dark:text-[#F1EDE5] dark:hover:bg-[#1b362d]'
              }`}
            >
              {t(locale, 'allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                    : 'bg-[#F2EDE3] text-[#17211D] hover:bg-[#E7DFD0] dark:bg-[#162C25] dark:text-[#F1EDE5] dark:hover:bg-[#1b362d]'
                }`}
              >
                {cat.name[locale]}
              </button>
            ))}
          </div>

          {/* Uniform 3-Column Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-xl border border-[#0D2F26]/10 bg-white py-16 text-center dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
              <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
                {locale === 'ar' ? 'لا توجد منتجات مطابقة لبحثك.' : 'Aucun produit ne correspond à votre recherche.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 text-sm font-medium text-[#A5824B] hover:underline cursor-pointer"
              >
                {locale === 'ar' ? 'إعادة تعيين الفلتر' : 'Réinitialiser les filtres'}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const effectivePrice = product.salePrice ?? product.price;
                const isOut = !product.unlimitedStock && product.stockQty <= 0;
                const isLow = !product.unlimitedStock && product.stockQty > 0 && product.stockQty <= product.lowStockThreshold;
                const cat = categories.find((c) => c.slug === product.categorySlug);

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#0D2F26]/10 bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#C9A86C]/15 dark:bg-[#11221D]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EDE3] dark:bg-[#162C25] cursor-pointer text-start"
                    >
                      {!failedImages[product.id] ? (
                        <img
                          src={product.image}
                          alt={product.name[locale]}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markImgFailed(product.id)}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-4 text-center text-[#0D2F26] dark:text-[#C9A86C]">
                          <span className="font-display text-xl">{product.name[locale]}</span>
                        </div>
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-[#52615B] dark:text-[#A6B4AD]">
                        <span>{cat?.name[locale] ?? product.categorySlug}</span>
                        <span aria-hidden="true"> · </span>
                        <span className={isOut ? 'text-red-700 dark:text-red-400' : isLow ? 'text-amber-700 dark:text-amber-400' : ''}>
                          {isOut ? t(locale, 'outOfStock') : isLow ? t(locale, 'lowStock') : t(locale, 'inStock')}
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-1.5 text-start font-display text-2xl font-semibold text-[#17211D] hover:text-[#0D2F26] dark:text-[#F1EDE5] dark:hover:text-[#C9A86C] cursor-pointer"
                      >
                        {product.name[locale]}
                      </button>

                      <p className="mt-1.5 line-clamp-2 text-sm text-[#52615B] dark:text-[#A6B4AD]">
                        {product.shortDesc[locale]}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-4 pt-5 border-t border-[#0D2F26]/8 dark:border-[#C9A86C]/12 mt-5">
                        <div className="dz-tabular flex items-baseline gap-2">
                          <span className="text-base font-semibold text-[#0D2F26] dark:text-[#C9A86C]">
                            {formatDzd(effectivePrice, locale)}
                          </span>
                          {product.salePrice && (
                            <span className="text-xs text-[#52615B] line-through dark:text-[#A6B4AD]">
                              {formatDzd(product.price, locale)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isOut}
                          onClick={() => onQuickAdd(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D2F26] px-3.5 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#134235] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#C9A86C] dark:text-[#0B1714] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {isOut ? t(locale, 'outOfStock') : t(locale, 'addToBag')}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Craftsmanship & Heritage Story Section */}
      <section className="relative border-y border-[#0D2F26]/10 bg-[#F2EDE3]/70 dark:border-[#C9A86C]/15 dark:bg-[#11221D]/70">
        <ZelligeBackdrop
          settings={settings.zellige}
          enabledForSection={settings.zellige.heritageEnabled}
          dark={theme === 'dark'}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#A5824B] dark:text-[#C9A86C]">
                {locale === 'ar' ? 'الأصالة الجزائرية' : 'Savoir-faire algérien'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5] lg:text-4xl">
                {t(locale, 'heritageTitle')}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#52615B] dark:text-[#A6B4AD]">
                {t(locale, 'heritageBody')}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 border-t border-[#0D2F26]/10 pt-6 lg:col-span-6 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-10 dark:border-[#C9A86C]/15">
              <div>
                <p className="font-mono dz-tabular text-3xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">58</p>
                <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                  {locale === 'ar' ? 'ولاية مغطاة' : 'Wilayas livrées'}
                </p>
              </div>
              <div>
                <p className="font-mono dz-tabular text-3xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">COD</p>
                <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                  {locale === 'ar' ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
                </p>
              </div>
              <div>
                <p className="font-mono dz-tabular text-3xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">2</p>
                <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                  {locale === 'ar' ? 'لغتان AR / FR' : 'Langues AR / FR'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
