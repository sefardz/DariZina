import { Globe, Moon, ShoppingBag, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { InstallerWizard } from './components/InstallerWizard';
import { OrderTracking } from './components/OrderTracking';
import { PhpPackageExplorer } from './components/PhpPackageExplorer';
import { ProductModal } from './components/ProductModal';
import { Storefront } from './components/Storefront';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_LOGS,
  INITIAL_MOVEMENTS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from './data/seed';
import { t } from './data/translations';
import { INITIAL_WILAYAS } from './data/wilayas';
import type {
  ActivityLog,
  AppView,
  CartItem,
  Coupon,
  InventoryMovement,
  Locale,
  Order,
  OrderStatus,
  Product,
  Review,
  StaffMember,
  StorePage,
  StoreSettings,
  ThemeMode,
  WilayaRate,
} from './types/darizina';

const STORAGE_KEY = 'darizina_state_v1';

function loadState<T>(fallback: T, field: string): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[field] !== undefined ? parsed[field] : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => loadState<Locale>('fr', 'locale'));
  const [theme, setTheme] = useState<ThemeMode>(() => loadState<ThemeMode>('light', 'theme'));
  const [view, setView] = useState<AppView>('storefront');
  const [storePage, setStorePage] = useState<StorePage>('home');

  const [products, setProducts] = useState<Product[]>(() => loadState(INITIAL_PRODUCTS, 'products'));
  const [wilayas, setWilayas] = useState<WilayaRate[]>(() => loadState(INITIAL_WILAYAS, 'wilayas'));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadState(INITIAL_COUPONS, 'coupons'));
  const [orders, setOrders] = useState<Order[]>(() => loadState(INITIAL_ORDERS, 'orders'));
  const [reviews, setReviews] = useState<Review[]>(() => loadState(INITIAL_REVIEWS, 'reviews'));
  const [movements, setMovements] = useState<InventoryMovement[]>(() => loadState(INITIAL_MOVEMENTS, 'movements'));
  const [logs, setLogs] = useState<ActivityLog[]>(() => loadState(INITIAL_LOGS, 'logs'));
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [settings, setSettings] = useState<StoreSettings>(() => loadState(INITIAL_SETTINGS, 'settings'));
  const [cart, setCart] = useState<CartItem[]>(() => loadState([], 'cart'));

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync <html dir/lang> and Tailwind v4 .dark class
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', locale);
    html.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
  }, [locale]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [theme]);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ locale, theme, products, wilayas, coupons, orders, reviews, movements, logs, settings, cart })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [locale, theme, products, wilayas, coupons, orders, reviews, movements, logs, settings, cart]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const pushLog = (action: string, target: string) => {
    const entry: ActivityLog = {
      id: `l-${Date.now()}`,
      actor: 'Nadir Ziani',
      role: 'super_admin',
      action,
      target,
      at: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };
    setLogs((prev) => [entry, ...prev].slice(0, 50));
  };

  const handleAddToCart = (productId: string, variantId: string | undefined, qty: number) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.variantId === variantId);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity + qty } : item));
      }
      return [...prev, { productId, variantId, quantity: qty }];
    });
    showToast(locale === 'ar' ? 'تمت الإضافة إلى السلة' : 'Ajouté au panier');
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToCart(product.id, product.variants[0]?.id, 1);
  };

  const handleUpdateQty = (productId: string, variantId: string | undefined, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId, variantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId && i.variantId === variantId ? { ...i, quantity: qty } : i))
    );
  };

  const handleRemoveFromCart = (productId: string, variantId: string | undefined) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  };

  const handlePlaceOrder = (payload: {
    customerName: string;
    customerPhone: string;
    wilayaId: number;
    commune: string;
    address: string;
    deliveryMethod: 'home' | 'office';
    couponCode?: string;
    notes?: string;
  }): Order => {
    const items = cart.map((ci) => {
      const p = products.find((x) => x.id === ci.productId)!;
      const v = p.variants.find((x) => x.id === ci.variantId);
      return {
        productId: p.id,
        sku: v?.sku ?? p.sku,
        nameFr: p.name.fr,
        nameAr: p.name.ar,
        variantLabel: v?.label.fr,
        unitPrice: v?.priceOverride ?? p.salePrice ?? p.price,
        unitCost: p.costPrice,
        quantity: ci.quantity,
      };
    });

    const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const allCostsPresent = items.every((it) => typeof it.unitCost === 'number');
    const costTotal = allCostsPresent
      ? items.reduce((s, it) => s + (it.unitCost ?? 0) * it.quantity, 0)
      : undefined;

    const coupon = payload.couponCode
      ? coupons.find((c) => c.code.toUpperCase() === payload.couponCode?.toUpperCase() && c.isActive)
      : undefined;
    const discount =
      coupon && subtotal >= coupon.minOrder
        ? coupon.type === 'percent'
          ? Math.round(subtotal * (coupon.value / 100))
          : Math.min(subtotal, coupon.value)
        : 0;

    const w = wilayas.find((x) => x.id === payload.wilayaId);
    const shippingFee =
      w && subtotal >= w.freeThreshold
        ? 0
        : payload.deliveryMethod === 'home'
        ? w?.homeFee ?? 600
        : w?.officeFee ?? 400;

    const ref = `DZ-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: `o-${Date.now()}`,
      ref,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      wilayaId: payload.wilayaId,
      commune: payload.commune,
      address: payload.address,
      deliveryMethod: payload.deliveryMethod,
      status: 'new',
      couponCode: coupon?.code,
      subtotal,
      discount,
      shippingFee,
      total: Math.max(0, subtotal - discount + shippingFee),
      costTotal,
      notes: payload.notes,
      createdAt: nowIso,
      items,
      history: [{ status: 'new', at: nowIso, note: 'Commande invitée COD créée' }],
    };

    // Atomic-style state update: order + stock decrement + inventory movement + coupon usage
    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const bought = items.filter((it) => it.productId === p.id).reduce((s, it) => s + it.quantity, 0);
        if (bought <= 0 || p.unlimitedStock) return p;
        return { ...p, stockQty: Math.max(0, p.stockQty - bought) };
      })
    );
    const newMovements: InventoryMovement[] = items.map((it) => {
      const p = products.find((x) => x.id === it.productId);
      return {
        id: `m-${Date.now()}-${it.sku}`,
        productId: it.productId,
        productName: it.nameFr,
        type: 'order_sale',
        delta: -it.quantity,
        stockAfter: Math.max(0, (p?.stockQty ?? 0) - it.quantity),
        reason: `COD ${ref}`,
        at: nowIso.replace('T', ' ').slice(0, 16),
      };
    });
    setMovements((prev) => [...newMovements, ...prev]);
    if (coupon) {
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, usedCount: c.usedCount + 1 } : c)));
    }
    setCart([]);
    pushLog('New guest COD order', ref);
    return newOrder;
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              history: [...o.history, { status, at: new Date().toISOString(), note: `Statut → ${status}` }],
            }
          : o
      )
    );
    pushLog('Updated order status', `${orderId} → ${status}`);
  };

  const handleAdjustStock = (productId: string, delta: number, reason: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    const after = Math.max(0, p.stockQty + delta);
    setProducts((prev) => prev.map((item) => (item.id === productId ? { ...item, stockQty: after } : item)));
    setMovements((prev) => [
      {
        id: `m-${Date.now()}`,
        productId,
        productName: p.name.fr,
        type: delta >= 0 ? 'restock' : 'manual_adjustment',
        delta,
        stockAfter: after,
        reason,
        at: new Date().toISOString().replace('T', ' ').slice(0, 16),
      },
      ...prev,
    ]);
    pushLog('Adjusted stock', `${p.sku} (${delta >= 0 ? '+' : ''}${delta})`);
    showToast(locale === 'ar' ? 'تم تحديث المخزون' : 'Stock mis à jour');
  };

  const handleSubmitReview = (productId: string, authorName: string, rating: number, comment: string) => {
    setReviews((prev) => [
      {
        id: `r-${Date.now()}`,
        productId,
        authorName,
        rating,
        comment,
        verifiedPurchase: false,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const handleExportBackup = () => {
    const data = JSON.stringify({ exportedAt: new Date().toISOString(), products, wilayas, coupons, orders, reviews, settings }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `darizina-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushLog('Exported JSON backup', 'darizina-backup.json');
  };

  const handleRestoreBackup = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.products || !parsed.wilayas) return false;
      setProducts(parsed.products);
      setWilayas(parsed.wilayas);
      if (parsed.coupons) setCoupons(parsed.coupons);
      if (parsed.orders) setOrders(parsed.orders);
      if (parsed.reviews) setReviews(parsed.reviews);
      if (parsed.settings) setSettings(parsed.settings);
      pushLog('Restored backup', parsed.exportedAt ?? 'JSON');
      return true;
    } catch {
      return false;
    }
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#17211D] dark:bg-[#0B1714] dark:text-[#F1EDE5]">
      {/* Slim Utility Bar (<= 36px) */}
      <div className="h-9 border-b border-[#0D2F26]/10 bg-[#0D2F26] px-4 text-xs text-[#FAF8F4] dark:border-[#C9A86C]/15 dark:bg-[#08120F] no-print">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4">
          <span className="truncate">{t(locale, 'codBanner')}</span>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setLocale((l) => (l === 'fr' ? 'ar' : 'fr'))}
              className="inline-flex items-center gap-1.5 hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              {locale === 'fr' ? 'العربية' : 'FR'}
            </button>
            <button
              type="button"
              onClick={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle theme"
              className="inline-flex items-center gap-1.5 hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              <span>{theme === 'light' ? (locale === 'ar' ? 'ليلي' : 'Sombre') : (locale === 'ar' ? 'نهاري' : 'Clair')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Independent Admin Mode vs Storefront/Installer/Package Shell */}
      {view === 'admin' ? (
        <AdminDashboard
          locale={locale}
          products={products}
          orders={orders}
          wilayas={wilayas}
          coupons={coupons}
          reviews={reviews}
          movements={movements}
          staff={staff}
          logs={logs}
          settings={settings}
          onExitAdmin={() => setView('storefront')}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onAdjustStock={handleAdjustStock}
          onAddProduct={(p) => {
            setProducts((prev) => [p, ...prev]);
            pushLog('Created product', p.sku);
            showToast(locale === 'ar' ? 'تم نشر المنتج' : 'Produit publié');
          }}
          onUpdateWilaya={(id, patch) => {
            setWilayas((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
          }}
          onToggleCoupon={(id) => {
            setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)));
          }}
          onCreateCoupon={(c) => {
            setCoupons((prev) => [c, ...prev]);
            pushLog('Created coupon', c.code);
          }}
          onModerateReview={(id, status) => {
            setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
            pushLog('Moderated review', `${id} → ${status}`);
          }}
          onUpdateSettings={(next) => {
            setSettings(next);
            pushLog('Updated theme settings', next.zellige.pattern);
          }}
          onExportBackup={handleExportBackup}
          onRestoreBackup={handleRestoreBackup}
        />
      ) : (
        <>
          {/* Strict 3-Zone Top Bar Contract */}
          <header className="sticky top-0 z-30 border-b border-[#0D2F26]/10 bg-[#FAF8F4]/95 backdrop-blur dark:border-[#C9A86C]/15 dark:bg-[#0B1714]/95 no-print">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
              {/* Zone 1: Single text brand wordmark */}
              <button
                type="button"
                onClick={() => {
                  setView('storefront');
                  setStorePage('home');
                }}
                className="font-display text-2xl font-semibold tracking-tight text-[#0D2F26] dark:text-[#C9A86C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(locale, 'brand')}
              </button>

              {/* Zone 2: 5 concise single-line nav links */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52615B] dark:text-[#A6B4AD]">
                <button
                  type="button"
                  onClick={() => {
                    setView('storefront');
                    setStorePage('home');
                  }}
                  className={`hover:text-[#0D2F26] dark:hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    view === 'storefront' && storePage === 'home' ? 'text-[#0D2F26] dark:text-[#C9A86C] underline underline-offset-8' : ''
                  }`}
                >
                  {t(locale, 'navShop')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('storefront');
                    setStorePage('about');
                  }}
                  className={`hover:text-[#0D2F26] dark:hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    view === 'storefront' && storePage === 'about' ? 'text-[#0D2F26] dark:text-[#C9A86C] underline underline-offset-8' : ''
                  }`}
                >
                  {t(locale, 'navHeritage')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('storefront');
                    setStorePage('track');
                  }}
                  className={`hover:text-[#0D2F26] dark:hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    view === 'storefront' && storePage === 'track' ? 'text-[#0D2F26] dark:text-[#C9A86C] underline underline-offset-8' : ''
                  }`}
                >
                  {t(locale, 'navTrack')}
                </button>
                <button
                  type="button"
                  onClick={() => setView('admin')}
                  className="hover:text-[#0D2F26] dark:hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(locale, 'navAdmin')}
                </button>
                <button
                  type="button"
                  onClick={() => setView('package')}
                  className={`hover:text-[#0D2F26] dark:hover:text-[#C9A86C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    view === 'package' ? 'text-[#0D2F26] dark:text-[#C9A86C] underline underline-offset-8' : ''
                  }`}
                >
                  {t(locale, 'navPackage')}
                </button>
              </nav>

              {/* Zone 3: Single primary action button */}
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D2F26] px-4 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#134235] dark:bg-[#C9A86C] dark:text-[#0B1714] whitespace-nowrap shrink-0 cursor-pointer dz-tabular"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {t(locale, 'bag')} ({cartCount})
              </button>
            </div>
          </header>

          <main className="flex-1">
            {view === 'storefront' && storePage === 'track' && (
              <OrderTracking locale={locale} orders={orders} wilayas={wilayas} />
            )}
            {view === 'storefront' && storePage !== 'track' && (
              <Storefront
                locale={locale}
                theme={theme}
                page={storePage}
                onChangePage={setStorePage}
                products={products}
                categories={INITIAL_CATEGORIES}
                settings={settings}
                onSelectProduct={setActiveProduct}
                onQuickAdd={handleQuickAdd}
              />
            )}
            {view === 'installer' && (
              <InstallerWizard locale={locale} onFinishToAdmin={() => setView('admin')} />
            )}
            {view === 'package' && (
              <PhpPackageExplorer locale={locale} onOpenInstaller={() => setView('installer')} />
            )}
          </main>

          <footer className="border-t border-[#0D2F26]/10 bg-white py-10 dark:border-[#C9A86C]/15 dark:bg-[#0E1C18] no-print">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
              <div>
                <p className="font-display text-xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">
                  {t(locale, 'brand')}
                </p>
                <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                  © 2026 DariZina · {settings.address[locale]}
                </p>
              </div>
              <div className="flex flex-wrap gap-5 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                <button type="button" onClick={() => { setView('storefront'); setStorePage('about'); }} className="hover:underline cursor-pointer">{t(locale, 'footerAbout')}</button>
                <button type="button" onClick={() => { setView('storefront'); setStorePage('faq'); }} className="hover:underline cursor-pointer">{t(locale, 'footerFaq')}</button>
                <button type="button" onClick={() => { setView('storefront'); setStorePage('shipping'); }} className="hover:underline cursor-pointer">{t(locale, 'footerShipping')}</button>
                <button type="button" onClick={() => { setView('storefront'); setStorePage('terms'); }} className="hover:underline cursor-pointer">{t(locale, 'footerTerms')}</button>
                <button type="button" onClick={() => { setView('storefront'); setStorePage('privacy'); }} className="hover:underline cursor-pointer">{t(locale, 'footerPrivacy')}</button>
                <button type="button" onClick={() => { setView('storefront'); setStorePage('contact'); }} className="hover:underline cursor-pointer">{t(locale, 'footerContact')}</button>
                <button type="button" onClick={() => setView('installer')} className="hover:underline text-[#A5824B] dark:text-[#C9A86C] cursor-pointer">{t(locale, 'footerInstaller')}</button>
              </div>
            </div>
          </footer>
        </>
      )}

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          locale={locale}
          reviews={reviews}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
          onSubmitReview={handleSubmitReview}
        />
      )}

      <CartCheckoutDrawer
        open={bagOpen}
        locale={locale}
        cart={cart}
        products={products}
        wilayas={wilayas}
        coupons={coupons}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromCart}
        onPlaceOrder={handlePlaceOrder}
      />

      {toast && (
        <div className="fixed bottom-5 start-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#0D2F26] px-5 py-2.5 text-xs font-medium text-[#FAF8F4] shadow-lg dark:bg-[#C9A86C] dark:text-[#0B1714]">
          {toast}
        </div>
      )}
    </div>
  );
}
