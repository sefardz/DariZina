import { CheckCircle2, Printer, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDzd } from '../data/seed';
import { t } from '../data/translations';
import type { CartItem, Coupon, Locale, Order, Product, WilayaRate } from '../types/darizina';

interface CartCheckoutDrawerProps {
  open: boolean;
  locale: Locale;
  cart: CartItem[];
  products: Product[];
  wilayas: WilayaRate[];
  coupons: Coupon[];
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string | undefined, qty: number) => void;
  onRemove: (productId: string, variantId: string | undefined) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    wilayaId: number;
    commune: string;
    address: string;
    deliveryMethod: 'home' | 'office';
    couponCode?: string;
    notes?: string;
  }) => Order;
}

export function CartCheckoutDrawer({
  open,
  locale,
  cart,
  products,
  wilayas,
  coupons,
  onClose,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaId, setWilayaId] = useState(16);
  const [commune, setCommune] = useState('Hydra');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'home' | 'office'>('home');
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.id === wilayaId) ?? wilayas[0],
    [wilayas, wilayaId]
  );

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant = product.variants.find((v) => v.id === item.variantId);
        const unitPrice = variant?.priceOverride ?? product.salePrice ?? product.price;
        return { item, product, variant, unitPrice, lineTotal: unitPrice * item.quantity };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const subtotal = detailedItems.reduce((sum, x) => sum + x.lineTotal, 0);

  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.minOrder) return 0;
    return appliedCoupon.type === 'percent'
      ? Math.round(subtotal * (appliedCoupon.value / 100))
      : Math.min(subtotal, appliedCoupon.value);
  }, [appliedCoupon, subtotal]);

  const shippingFee = useMemo(() => {
    if (!selectedWilaya || subtotal === 0) return 0;
    if (subtotal >= selectedWilaya.freeThreshold) return 0;
    return deliveryMethod === 'home' ? selectedWilaya.homeFee : selectedWilaya.officeFee;
  }, [selectedWilaya, subtotal, deliveryMethod]);

  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  if (!open) return null;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.isActive);
    if (!found) {
      setAppliedCoupon(null);
      setCouponMsg(locale === 'ar' ? 'الكود غير صالح.' : 'Code promo invalide.');
      return;
    }
    if (subtotal < found.minOrder) {
      setAppliedCoupon(null);
      setCouponMsg(
        locale === 'ar'
          ? `الحد الأدنى للطلب: ${formatDzd(found.minOrder, locale)}`
          : `Montant minimum requis : ${formatDzd(found.minOrder, locale)}`
      );
      return;
    }
    setAppliedCoupon(found);
    setCouponMsg(locale === 'ar' ? 'تم تطبيق الخصم.' : 'Remise appliquée.');
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || phone.replace(/\D/g, '').length < 9 || !commune.trim() || !address.trim()) {
      setFormError(
        locale === 'ar'
          ? 'يرجى تعبئة جميع الحقول المطلوبة بشكل صحيح.'
          : 'Veuillez renseigner un nom, un numéro valide (9+ chiffres), la commune et l’adresse.'
      );
      return;
    }
    const order = onPlaceOrder({
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      wilayaId,
      commune: commune.trim(),
      address: address.trim(),
      deliveryMethod,
      couponCode: appliedCoupon?.code,
      notes: notes.trim() || undefined,
    });
    setConfirmedOrder(order);
    setStep('done');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-lg flex-col bg-[#FAF8F4] shadow-2xl dark:bg-[#0B1714]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#0D2F26]/10 px-6 py-4 dark:border-[#C9A86C]/15">
          <h2 className="font-display text-2xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
            {step === 'cart' && `${t(locale, 'bag')} (${cart.reduce((s, i) => s + i.quantity, 0)})`}
            {step === 'checkout' && t(locale, 'checkoutTitle')}
            {step === 'done' && t(locale, 'orderConfirmed')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-[#52615B] hover:bg-[#0D2F26]/10 dark:text-[#A6B4AD] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'done' && confirmedOrder ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-emerald-700/20 bg-emerald-50/70 p-5 text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-200">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{t(locale, 'orderConfirmed')}</span>
                </div>
                <p className="mt-2 font-mono text-lg dz-tabular">{confirmedOrder.ref}</p>
                <p className="mt-1 text-xs">
                  {confirmedOrder.customerName} · {confirmedOrder.customerPhone}
                </p>
                <p className="text-xs">
                  {confirmedOrder.commune} — {selectedWilaya ? (locale === 'ar' ? selectedWilaya.nameAr : selectedWilaya.nameFr) : ''}
                </p>
              </div>
              <div className="space-y-2 border-t border-[#0D2F26]/10 pt-4 text-sm dz-tabular dark:border-[#C9A86C]/15">
                <div className="flex justify-between">
                  <span className="text-[#52615B] dark:text-[#A6B4AD]">{t(locale, 'subtotal')}</span>
                  <span>{formatDzd(confirmedOrder.subtotal, locale)}</span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span>{t(locale, 'discount')} ({confirmedOrder.couponCode})</span>
                    <span>−{formatDzd(confirmedOrder.discount, locale)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#52615B] dark:text-[#A6B4AD]">{t(locale, 'shipping')}</span>
                  <span>{confirmedOrder.shippingFee === 0 ? t(locale, 'free') : formatDzd(confirmedOrder.shippingFee, locale)}</span>
                </div>
                <div className="flex justify-between border-t border-[#0D2F26]/10 pt-3 text-base font-semibold dark:border-[#C9A86C]/15">
                  <span>{t(locale, 'total')}</span>
                  <span>{formatDzd(confirmedOrder.total, locale)}</span>
                </div>
              </div>
              <div className="flex gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#0D2F26]/20 px-4 py-2.5 text-sm font-medium dark:border-[#C9A86C]/30 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  {t(locale, 'printReceipt')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    setConfirmedOrder(null);
                    setAppliedCoupon(null);
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-[#0D2F26] px-4 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
                >
                  {t(locale, 'continueShopping')}
                </button>
              </div>
            </div>
          ) : detailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">{t(locale, 'emptyBag')}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 rounded-lg bg-[#0D2F26] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
              >
                {t(locale, 'continueShopping')}
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {detailedItems.map(({ item, product, variant, unitPrice, lineTotal }) => (
                <div
                  key={`${item.productId}-${item.variantId ?? 'base'}`}
                  className="flex gap-4 border-b border-[#0D2F26]/10 pb-4 dark:border-[#C9A86C]/15"
                >
                  <img
                    src={product.image}
                    alt={product.name[locale]}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 rounded-lg object-cover bg-[#F2EDE3]"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#17211D] dark:text-[#F1EDE5]">
                          {product.name[locale]}
                        </h3>
                        {variant && (
                          <p className="text-xs text-[#52615B] dark:text-[#A6B4AD]">{variant.label[locale]}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.productId, item.variantId)}
                        className="text-[#52615B] hover:text-red-600 cursor-pointer"
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded border border-[#0D2F26]/15 dark:border-[#C9A86C]/20">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, item.quantity - 1)}
                          className="px-2.5 py-1 text-xs cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 text-xs dz-tabular">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, item.quantity + 1)}
                          className="px-2.5 py-1 text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold dz-tabular text-[#0D2F26] dark:text-[#C9A86C]">
                        {formatDzd(lineTotal, locale)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#52615B] dark:text-[#A6B4AD] dz-tabular">
                      {formatDzd(unitPrice, locale)} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}

              {/* Coupon Box */}
              <div className="pt-2">
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={t(locale, 'couponPlaceholder')}
                    className="flex-1 rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-lg border border-[#0D2F26]/20 px-4 py-2 text-xs font-medium hover:bg-[#0D2F26]/5 dark:border-[#C9A86C]/30 whitespace-nowrap cursor-pointer"
                  >
                    {t(locale, 'apply')}
                  </button>
                </div>
                {couponMsg && <p className="mt-1.5 text-xs text-[#A5824B] dark:text-[#C9A86C]">{couponMsg}</p>}
              </div>
            </div>
          ) : (
            <form id="dz-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                  {formError}
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium">{t(locale, 'fullName')}</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2.5 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t(locale, 'phone')}</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0550 00 00 00"
                  className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2.5 text-sm dz-tabular dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">{t(locale, 'wilaya')}</label>
                  <select
                    value={wilayaId}
                    onChange={(e) => {
                      const nextId = Number(e.target.value);
                      setWilayaId(nextId);
                      const nextW = wilayas.find((w) => w.id === nextId);
                      setCommune(nextW?.communes[0] ?? nextW?.nameFr ?? '');
                    }}
                    className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2.5 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                  >
                    {wilayas.filter((w) => w.isActive).map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.code} — {locale === 'ar' ? w.nameAr : w.nameFr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t(locale, 'commune')}</label>
                  <input
                    required
                    list="dz-communes"
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2.5 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                  />
                  <datalist id="dz-communes">
                    {selectedWilaya?.communes.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t(locale, 'address')}</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2.5 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!selectedWilaya?.homeEnabled}
                  onClick={() => setDeliveryMethod('home')}
                  className={`rounded-lg border p-3 text-start text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                    deliveryMethod === 'home'
                      ? 'border-[#0D2F26] bg-[#0D2F26]/5 dark:border-[#C9A86C] dark:bg-[#C9A86C]/10'
                      : 'border-[#0D2F26]/15 dark:border-[#C9A86C]/20'
                  }`}
                >
                  <p className="font-semibold">{t(locale, 'homeDelivery')}</p>
                  <p className="mt-1 dz-tabular text-[#52615B] dark:text-[#A6B4AD]">
                    {subtotal >= (selectedWilaya?.freeThreshold ?? Infinity)
                      ? t(locale, 'free')
                      : formatDzd(selectedWilaya?.homeFee ?? 0, locale)}
                  </p>
                </button>
                <button
                  type="button"
                  disabled={!selectedWilaya?.officeEnabled}
                  onClick={() => setDeliveryMethod('office')}
                  className={`rounded-lg border p-3 text-start text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                    deliveryMethod === 'office'
                      ? 'border-[#0D2F26] bg-[#0D2F26]/5 dark:border-[#C9A86C] dark:bg-[#C9A86C]/10'
                      : 'border-[#0D2F26]/15 dark:border-[#C9A86C]/20'
                  }`}
                >
                  <p className="font-semibold">{t(locale, 'officePickup')}</p>
                  <p className="mt-1 dz-tabular text-[#52615B] dark:text-[#A6B4AD]">
                    {subtotal >= (selectedWilaya?.freeThreshold ?? Infinity)
                      ? t(locale, 'free')
                      : formatDzd(selectedWilaya?.officeFee ?? 0, locale)}
                  </p>
                </button>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t(locale, 'notes')}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                />
              </div>
            </form>
          )}
        </div>

        {detailedItems.length > 0 && step !== 'done' && (
          <div className="border-t border-[#0D2F26]/10 bg-white px-6 py-5 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
            <div className="space-y-1.5 text-sm dz-tabular">
              <div className="flex justify-between text-[#52615B] dark:text-[#A6B4AD]">
                <span>{t(locale, 'subtotal')}</span>
                <span>{formatDzd(subtotal, locale)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>{t(locale, 'discount')}</span>
                  <span>−{formatDzd(discount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#52615B] dark:text-[#A6B4AD]">
                <span>
                  {t(locale, 'shipping')} ({selectedWilaya ? (locale === 'ar' ? selectedWilaya.nameAr : selectedWilaya.nameFr) : ''})
                </span>
                <span>{shippingFee === 0 ? t(locale, 'free') : formatDzd(shippingFee, locale)}</span>
              </div>
              <div className="flex justify-between border-t border-[#0D2F26]/10 pt-2.5 text-base font-semibold dark:border-[#C9A86C]/15">
                <span>{t(locale, 'total')}</span>
                <span>{formatDzd(grandTotal, locale)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 w-full rounded-lg bg-[#0D2F26] py-3 text-sm font-medium text-[#FAF8F4] hover:bg-[#134235] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
              >
                {t(locale, 'checkoutTitle')}
              </button>
            ) : (
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="rounded-lg border border-[#0D2F26]/20 px-4 py-3 text-sm font-medium dark:border-[#C9A86C]/30 cursor-pointer"
                >
                  {locale === 'ar' ? 'رجوع' : 'Retour'}
                </button>
                <button
                  type="submit"
                  form="dz-checkout-form"
                  className="flex-1 rounded-lg bg-[#0D2F26] py-3 text-sm font-medium text-[#FAF8F4] hover:bg-[#134235] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer"
                >
                  {t(locale, 'confirmOrder')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
