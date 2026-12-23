import { Search } from 'lucide-react';
import { useState } from 'react';
import { formatDzd } from '../data/seed';
import { STATUS_LABELS, t } from '../data/translations';
import type { Locale, Order, OrderStatus, WilayaRate } from '../types/darizina';

const TIMELINE: OrderStatus[] = ['new', 'pending_confirmation', 'confirmed', 'preparing', 'shipped', 'delivered'];

interface OrderTrackingProps {
  locale: Locale;
  orders: Order[];
  wilayas: WilayaRate[];
}

export function OrderTracking({ locale, orders, wilayas }: OrderTrackingProps) {
  const [query, setQuery] = useState('DZ-2026-1042');
  const [result, setResult] = useState<Order | null>(orders[0] ?? null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const found =
      orders.find(
        (o) =>
          o.ref.toLowerCase() === q ||
          o.customerPhone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))
      ) ?? null;
    setResult(found);
    setSearched(true);
  };

  const w = result ? wilayas.find((x) => x.id === result.wilayaId) : null;
  const activeStepIdx = result ? TIMELINE.indexOf(result.status) : -1;

  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="font-display text-4xl font-semibold text-[#0D2F26] dark:text-[#F1EDE5]">
        {t(locale, 'trackTitle')}
      </h1>
      <p className="mt-2 text-sm text-[#52615B] dark:text-[#A6B4AD]">
        {locale === 'ar'
          ? 'أدخل رقم الطلب أو رقم الهاتف المستخدم عند تأكيد الطلبية.'
          : 'Saisissez votre référence de commande (ex: DZ-2026-1042) ou votre numéro de téléphone.'}
      </p>

      <form onSubmit={handleSearch} className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#52615B]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(locale, 'trackPlaceholder')}
            className="w-full rounded-lg border border-[#0D2F26]/15 bg-white py-3 ps-10 pe-4 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#0D2F26] px-6 py-3 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] whitespace-nowrap cursor-pointer"
        >
          {t(locale, 'trackButton')}
        </button>
      </form>

      {!result && searched && (
        <div className="mt-8 rounded-xl border border-[#0D2F26]/10 bg-white p-8 text-center text-sm text-[#52615B] dark:border-[#C9A86C]/15 dark:bg-[#11221D] dark:text-[#A6B4AD]">
          {locale === 'ar' ? 'لم يتم العثور على طلب بهذه البيانات.' : 'Aucune commande trouvée avec cette référence.'}
        </div>
      )}

      {result && (
        <div className="mt-8 rounded-xl border border-[#0D2F26]/10 bg-white p-6 lg:p-8 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#0D2F26]/10 pb-5 dark:border-[#C9A86C]/15">
            <div>
              <p className="font-mono text-xl font-semibold dz-tabular text-[#0D2F26] dark:text-[#C9A86C]">{result.ref}</p>
              <p className="mt-1 text-sm text-[#52615B] dark:text-[#A6B4AD]">
                {result.customerName} · {result.commune} ({w ? (locale === 'ar' ? w.nameAr : w.nameFr) : result.wilayaId})
              </p>
            </div>
            <div className="text-end">
              <p className="text-sm font-semibold">{STATUS_LABELS[result.status][locale]}</p>
              <p className="text-xs dz-tabular text-[#52615B] dark:text-[#A6B4AD]">{formatDzd(result.total, locale)}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {TIMELINE.map((st, idx) => {
              const reached = activeStepIdx >= idx;
              return (
                <div
                  key={st}
                  className={`rounded-lg border p-3 text-center text-xs ${
                    reached
                      ? 'border-[#0D2F26] bg-[#0D2F26] text-[#FAF8F4] dark:border-[#C9A86C] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                      : 'border-[#0D2F26]/10 text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]'
                  }`}
                >
                  {STATUS_LABELS[st][locale]}
                </div>
              );
            })}
          </div>

          <div className="mt-6 divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
            {result.items.map((item) => (
              <div key={item.sku} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{locale === 'ar' ? item.nameAr : item.nameFr}</p>
                  <p className="text-xs text-[#52615B] dark:text-[#A6B4AD] font-mono">
                    {item.sku} × {item.quantity}
                  </p>
                </div>
                <span className="dz-tabular font-medium">{formatDzd(item.unitPrice * item.quantity, locale)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
