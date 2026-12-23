import {
  BarChart3,
  Boxes,
  DatabaseBackup,
  Download,
  LayoutDashboard,
  MessageSquare,
  Package,
  Palette,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDzd } from '../data/seed';
import { STATUS_LABELS } from '../data/translations';
import type {
  ActivityLog,
  AdminRoleSlug,
  Coupon,
  InventoryMovement,
  Locale,
  Order,
  OrderStatus,
  Product,
  Review,
  StaffMember,
  StoreSettings,
  WilayaRate,
  ZelligePatternId,
} from '../types/darizina';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'shipping'
  | 'coupons'
  | 'reviews'
  | 'theme'
  | 'staff'
  | 'backup';

const ROLE_LABELS: Record<AdminRoleSlug, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  orders_manager: 'Orders Manager',
  products_manager: 'Products Manager',
  inventory_manager: 'Inventory Manager',
  support: 'Customer Support',
  reports_viewer: 'Reports Viewer',
};

interface AdminDashboardProps {
  locale: Locale;
  products: Product[];
  orders: Order[];
  wilayas: WilayaRate[];
  coupons: Coupon[];
  reviews: Review[];
  movements: InventoryMovement[];
  staff: StaffMember[];
  logs: ActivityLog[];
  settings: StoreSettings;
  onExitAdmin: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAdjustStock: (productId: string, delta: number, reason: string) => void;
  onAddProduct: (product: Product) => void;
  onUpdateWilaya: (wilayaId: number, patch: Partial<WilayaRate>) => void;
  onToggleCoupon: (id: string) => void;
  onCreateCoupon: (coupon: Coupon) => void;
  onModerateReview: (id: string, status: 'approved' | 'rejected') => void;
  onUpdateSettings: (next: StoreSettings) => void;
  onExportBackup: () => void;
  onRestoreBackup: (json: string) => boolean;
}

export function AdminDashboard({
  locale,
  products,
  orders,
  wilayas,
  coupons,
  reviews,
  movements,
  staff,
  logs,
  settings,
  onExitAdmin,
  onUpdateOrderStatus,
  onAdjustStock,
  onAddProduct,
  onUpdateWilaya,
  onToggleCoupon,
  onCreateCoupon,
  onModerateReview,
  onUpdateSettings,
  onExportBackup,
  onRestoreBackup,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [activeRole, setActiveRole] = useState<AdminRoleSlug>('super_admin');
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'all'>('all');
  const [wilayaSearch, setWilayaSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  // Quick product form state
  const [newSku, setNewSku] = useState('');
  const [newNameFr, setNewNameFr] = useState('');
  const [newNameAr, setNewNameAr] = useState('');
  const [newPrice, setNewPrice] = useState('5500');
  const [newCost, setNewCost] = useState('2600');
  const [newStock, setNewStock] = useState('12');

  // Quick coupon form state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponValue, setCouponValue] = useState('10');

  // Quick stock adjustment
  const [adjProdId, setAdjProdId] = useState(products[0]?.id ?? '');
  const [adjDelta, setAdjDelta] = useState('5');
  const [adjReason, setAdjReason] = useState('Réassort atelier');

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'returned');
    const revenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const hasAllCosts = activeOrders.length > 0 && activeOrders.every((o) => typeof o.costTotal === 'number');
    const totalCost = activeOrders.reduce((s, o) => s + (o.costTotal ?? 0), 0);
    const profit = hasAllCosts ? revenue - totalCost : null;
    const lowStock = products.filter((p) => !p.unlimitedStock && p.stockQty <= p.lowStockThreshold).length;
    const pendingReviews = reviews.filter((r) => r.status === 'pending').length;
    return { revenue, profit, count: orders.length, lowStock, pendingReviews };
  }, [orders, products, reviews]);

  const salesByWilaya = useMemo(() => {
    const map = new Map<number, number>();
    for (const o of orders) {
      if (o.status === 'cancelled' || o.status === 'returned') continue;
      map.set(o.wilayaId, (map.get(o.wilayaId) ?? 0) + o.total);
    }
    return Array.from(map.entries())
      .map(([id, total]) => ({
        wilaya: wilayas.find((w) => w.id === id),
        total,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, [orders, wilayas]);

  const filteredOrders = useMemo(
    () => (orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter)),
    [orders, orderFilter]
  );

  const filteredWilayas = useMemo(() => {
    const q = wilayaSearch.trim().toLowerCase();
    if (!q) return wilayas;
    return wilayas.filter(
      (w) =>
        w.code.includes(q) ||
        w.nameFr.toLowerCase().includes(q) ||
        w.nameAr.includes(q)
    );
  }, [wilayas, wilayaSearch]);

  const exportOrdersCsv = () => {
    const header = ['Ref', 'Customer', 'Phone', 'Wilaya', 'Commune', 'Status', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Date'];
    const rows = orders.map((o) => {
      const w = wilayas.find((x) => x.id === o.wilayaId);
      return [
        o.ref,
        `"${o.customerName}"`,
        `"${o.customerPhone}"`,
        `"${w?.nameFr ?? o.wilayaId}"`,
        `"${o.commune}"`,
        o.status,
        o.subtotal,
        o.discount,
        o.shippingFee,
        o.total,
        o.createdAt,
      ].join(',');
    });
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `darizina-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: AdminTab; labelFr: string; labelAr: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', labelFr: 'Tableau de bord', labelAr: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'orders', labelFr: 'Commandes COD', labelAr: 'الطلبات', icon: ShoppingBag },
    { id: 'products', labelFr: 'Produits', labelAr: 'المنتجات', icon: Package },
    { id: 'inventory', labelFr: 'Inventaire', labelAr: 'المخزون', icon: Boxes },
    { id: 'shipping', labelFr: '58 Wilayas', labelAr: '58 ولاية', icon: Truck },
    { id: 'coupons', labelFr: 'Coupons', labelAr: 'القسائم', icon: Tag },
    { id: 'reviews', labelFr: 'Avis clients', labelAr: 'التقييمات', icon: MessageSquare },
    { id: 'theme', labelFr: 'Thème & Zellige', labelAr: 'الزليج والمظهر', icon: Palette },
    { id: 'staff', labelFr: 'Équipe & Logs', labelAr: 'الفريق والسجل', icon: ShieldCheck },
    { id: 'backup', labelFr: 'Sauvegarde', labelAr: 'النسخ الاحتياطي', icon: DatabaseBackup },
  ];

  const handleCustomPatternUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({
          ...settings,
          zellige: {
            ...settings.zellige,
            enabled: true,
            pattern: 'custom',
            customDataUrl: reader.result,
          },
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const selectedOrder = selectedOrderId ? orders.find((o) => o.id === selectedOrderId) : null;

  return (
    <div className="flex min-h-[calc(100vh-36px)] bg-[#FAF8F4] dark:bg-[#0B1714]">
      {/* Independent Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-[#0D2F26]/10 bg-white lg:flex lg:flex-col dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
        <div className="border-b border-[#0D2F26]/10 px-6 py-5 dark:border-[#C9A86C]/15">
          <p className="font-display text-2xl font-semibold text-[#0D2F26] dark:text-[#C9A86C]">
            {locale === 'ar' ? 'إدارة داري زينة' : 'DariZina Admin'}
          </p>
          <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
            /admin · {ROLE_LABELS[activeRole]}
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                    : 'text-[#52615B] hover:bg-[#F2EDE3] hover:text-[#17211D] dark:text-[#A6B4AD] dark:hover:bg-[#162C25] dark:hover:text-[#F1EDE5]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{locale === 'ar' ? item.labelAr : item.labelFr}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#0D2F26]/10 p-4 dark:border-[#C9A86C]/15">
          <label className="mb-1 block text-[11px] text-[#52615B] dark:text-[#A6B4AD]">
            {locale === 'ar' ? 'معاينة صلاحيات الدور' : 'Prévisualiser le rôle RBAC'}
          </label>
          <select
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value as AdminRoleSlug)}
            className="w-full rounded-lg border border-[#0D2F26]/15 bg-[#FAF8F4] px-2.5 py-2 text-xs dark:border-[#C9A86C]/20 dark:bg-[#0B1714]"
          >
            {(Object.keys(ROLE_LABELS) as AdminRoleSlug[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-3 w-full rounded-lg border border-[#0D2F26]/20 py-2 text-xs font-medium hover:bg-[#F2EDE3] dark:border-[#C9A86C]/30 dark:hover:bg-[#162C25] cursor-pointer"
          >
            {locale === 'ar' ? 'العودة للمتجر' : 'Retour boutique'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0D2F26]/10 bg-white px-6 py-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-[#17211D] dark:text-[#F1EDE5]">
              {navItems.find((n) => n.id === tab)?.[locale === 'ar' ? 'labelAr' : 'labelFr']}
            </h1>
            <span className="text-xs text-[#52615B] dark:text-[#A6B4AD]">· {ROLE_LABELS[activeRole]}</span>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as AdminTab)}
              className="rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-1.5 text-xs dark:border-[#C9A86C]/20 dark:bg-[#0B1714]"
            >
              {navItems.map((n) => (
                <option key={n.id} value={n.id}>
                  {locale === 'ar' ? n.labelAr : n.labelFr}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={exportOrdersCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D2F26]/20 px-3.5 py-2 text-xs font-medium hover:bg-[#F2EDE3] dark:border-[#C9A86C]/30 dark:hover:bg-[#162C25] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="rounded-lg bg-[#0D2F26] px-3.5 py-2 text-xs font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] whitespace-nowrap cursor-pointer lg:hidden"
            >
              {locale === 'ar' ? 'المتجر' : 'Boutique'}
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8 space-y-8">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: locale === 'ar' ? 'إجمالي المبيعات (CA)' : 'Chiffre d’affaires', value: formatDzd(stats.revenue, locale) },
                  {
                    label: locale === 'ar' ? 'الربح الصافي (مع التكلفة)' : 'Marge estimée (coût connu)',
                    value: stats.profit !== null ? formatDzd(stats.profit, locale) : '—',
                  },
                  { label: locale === 'ar' ? 'عدد الطلبات' : 'Commandes COD', value: String(stats.count) },
                  { label: locale === 'ar' ? 'تنبيهات المخزون' : 'Alertes stock bas', value: String(stats.lowStock) },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-[#0D2F26]/10 bg-white p-5 dark:border-[#C9A86C]/15 dark:bg-[#11221D]"
                  >
                    <p className="text-xs text-[#52615B] dark:text-[#A6B4AD]">{kpi.label}</p>
                    <p className="mt-2 font-mono text-2xl font-semibold dz-tabular text-[#0D2F26] dark:text-[#C9A86C]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-[#0D2F26]/10 bg-white p-6 lg:col-span-7 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold">{locale === 'ar' ? 'المبيعات حسب الولاية' : 'Ventes par wilaya'}</h2>
                    <BarChart3 className="h-4 w-4 text-[#A5824B]" />
                  </div>
                  <div className="space-y-3">
                    {salesByWilaya.map((entry) => {
                      const maxVal = salesByWilaya[0]?.total || 1;
                      const pct = Math.round((entry.total / maxVal) * 100);
                      return (
                        <div key={entry.wilaya?.id ?? entry.total}>
                          <div className="mb-1 flex justify-between text-xs">
                            <span>
                              {entry.wilaya?.code} — {locale === 'ar' ? entry.wilaya?.nameAr : entry.wilaya?.nameFr}
                            </span>
                            <span className="font-mono dz-tabular">{formatDzd(entry.total, locale)}</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F2EDE3] dark:bg-[#162C25]">
                            <div
                              className="h-2 rounded-full bg-[#0D2F26] dark:bg-[#C9A86C]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-[#0D2F26]/10 bg-white p-6 lg:col-span-5 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                  <h2 className="mb-4 text-sm font-semibold">{locale === 'ar' ? 'آخر الطلبات' : 'Dernières commandes'}</h2>
                  <div className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <p className="font-mono font-medium">{o.ref}</p>
                          <p className="text-[#52615B] dark:text-[#A6B4AD]">{o.customerName}</p>
                        </div>
                        <div className="text-end">
                          <p className="font-mono dz-tabular font-semibold">{formatDzd(o.total, locale)}</p>
                          <p className="text-[#52615B] dark:text-[#A6B4AD]">{STATUS_LABELS[o.status][locale]}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(['all', 'new', 'pending_confirmation', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'returned'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#0D2F26] text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                        : 'bg-white border border-[#0D2F26]/10 dark:bg-[#11221D] dark:border-[#C9A86C]/15'
                    }`}
                  >
                    {st === 'all' ? (locale === 'ar' ? 'الكل' : 'Toutes') : STATUS_LABELS[st][locale]}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#0D2F26]/10 bg-white dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <table className="w-full text-start text-sm">
                  <thead className="border-b border-[#0D2F26]/10 text-xs text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]">
                    <tr>
                      <th className="px-4 py-3 text-start">Ref</th>
                      <th className="px-4 py-3 text-start">Client</th>
                      <th className="px-4 py-3 text-start">Wilaya</th>
                      <th className="px-4 py-3 text-end">Total</th>
                      <th className="px-4 py-3 text-start">Statut</th>
                      <th className="px-4 py-3 text-end">Facture</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {filteredOrders.map((o) => {
                      const w = wilayas.find((x) => x.id === o.wilayaId);
                      return (
                        <tr key={o.id} className="hover:bg-[#FAF8F4] dark:hover:bg-[#162C25]/50">
                          <td className="px-4 py-3 font-mono text-xs">{o.ref}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium">{o.customerName}</p>
                            <p className="text-xs text-[#52615B] dark:text-[#A6B4AD] dz-tabular">{o.customerPhone}</p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {w?.code} · {o.commune}
                          </td>
                          <td className="px-4 py-3 text-end font-mono dz-tabular font-semibold">
                            {formatDzd(o.total, locale)}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={o.status}
                              onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                              className="rounded border border-[#0D2F26]/15 bg-transparent px-2 py-1 text-xs dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
                            >
                              {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => (
                                <option key={s} value={s}>
                                  {STATUS_LABELS[s][locale]}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-end">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(o.id)}
                              className="inline-flex items-center gap-1 text-xs text-[#A5824B] hover:underline cursor-pointer"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {selectedOrder && (
                <div className="rounded-xl border border-[#0D2F26]/15 bg-white p-6 dark:border-[#C9A86C]/20 dark:bg-[#11221D]">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-display text-2xl font-semibold">DariZina — Facture COD</p>
                      <p className="font-mono text-sm dz-tabular">{selectedOrder.ref}</p>
                      <p className="mt-1 text-xs text-[#52615B] dark:text-[#A6B4AD]">
                        {selectedOrder.customerName} · {selectedOrder.customerPhone} · {selectedOrder.address}, {selectedOrder.commune}
                      </p>
                    </div>
                    <div className="flex gap-2 no-print">
                      <button type="button" onClick={() => window.print()} className="rounded bg-[#0D2F26] px-3 py-1.5 text-xs text-[#FAF8F4] cursor-pointer">
                        Imprimer
                      </button>
                      <button type="button" onClick={() => setSelectedOrderId(null)} className="rounded border px-3 py-1.5 text-xs cursor-pointer">
                        Fermer
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 divide-y text-xs">
                    {selectedOrder.items.map((it) => (
                      <div key={it.sku} className="flex justify-between py-2">
                        <span>{it.nameFr} × {it.quantity}</span>
                        <span className="font-mono dz-tabular">{formatDzd(it.unitPrice * it.quantity, locale)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-3 font-semibold text-sm">
                      <span>Total à encaisser (COD)</span>
                      <span className="font-mono dz-tabular">{formatDzd(selectedOrder.total, locale)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="overflow-x-auto rounded-xl border border-[#0D2F26]/10 bg-white lg:col-span-8 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#0D2F26]/10 text-xs text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]">
                    <tr>
                      <th className="px-4 py-3 text-start">SKU</th>
                      <th className="px-4 py-3 text-start">Produit (FR / AR)</th>
                      <th className="px-4 py-3 text-end">Prix</th>
                      <th className="px-4 py-3 text-end">Coût</th>
                      <th className="px-4 py-3 text-end">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{p.name.fr}</p>
                          <p className="text-xs text-[#52615B] dark:text-[#A6B4AD]">{p.name.ar}</p>
                        </td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular">{formatDzd(p.salePrice ?? p.price, locale)}</td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular text-[#52615B] dark:text-[#A6B4AD]">
                          {p.costPrice ? formatDzd(p.costPrice, locale) : '—'}
                        </td>
                        <td className={`px-4 py-3 text-end font-mono dz-tabular font-semibold ${p.stockQty <= p.lowStockThreshold ? 'text-amber-700 dark:text-amber-400' : ''}`}>
                          {p.stockQty}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSku.trim() || !newNameFr.trim()) return;
                  onAddProduct({
                    id: `p-${Date.now()}`,
                    sku: newSku.trim().toUpperCase(),
                    slug: newSku.trim().toLowerCase(),
                    categorySlug: 'mabkhara',
                    name: { fr: newNameFr.trim(), ar: newNameAr.trim() || newNameFr.trim() },
                    shortDesc: { fr: 'Nouvelle création ajoutée depuis /admin.', ar: 'منتج جديد مضاف من لوحة التحكم.' },
                    description: { fr: 'Pièce artisanale algérienne.', ar: 'قطعة حرفية جزائرية.' },
                    origin: { fr: 'Atelier Alger', ar: 'ورشة الجزائر' },
                    image: '/src/assets/images/product_mabkhara_brass_1798055519955.jpg',
                    gallery: ['/src/assets/images/product_mabkhara_brass_1798055519955.jpg'],
                    price: Number(newPrice) || 5000,
                    costPrice: Number(newCost) || undefined,
                    stockQty: Number(newStock) || 0,
                    lowStockThreshold: 5,
                    status: 'published',
                    variants: [],
                  });
                  setNewSku('');
                  setNewNameFr('');
                  setNewNameAr('');
                }}
                className="space-y-3 rounded-xl border border-[#0D2F26]/10 bg-white p-5 lg:col-span-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]"
              >
                <h3 className="text-sm font-semibold">{locale === 'ar' ? 'إضافة منتج جديد' : 'Nouveau produit'}</h3>
                <input required value={newSku} onChange={(e) => setNewSku(e.target.value)} placeholder="SKU (DZ-NEW-007)" className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
                <input required value={newNameFr} onChange={(e) => setNewNameFr(e.target.value)} placeholder="Nom (FR)" className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
                <input value={newNameAr} onChange={(e) => setNewNameAr(e.target.value)} placeholder="الاسم (AR)" dir="rtl" className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
                <div className="grid grid-cols-3 gap-2">
                  <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Prix" className="rounded-lg border border-[#0D2F26]/15 bg-transparent px-2.5 py-2 text-sm dz-tabular dark:border-[#C9A86C]/20" />
                  <input type="number" value={newCost} onChange={(e) => setNewCost(e.target.value)} placeholder="Coût" className="rounded-lg border border-[#0D2F26]/15 bg-transparent px-2.5 py-2 text-sm dz-tabular dark:border-[#C9A86C]/20" />
                  <input type="number" value={newStock} onChange={(e) => setNewStock(e.target.value)} placeholder="Stock" className="rounded-lg border border-[#0D2F26]/15 bg-transparent px-2.5 py-2 text-sm dz-tabular dark:border-[#C9A86C]/20" />
                </div>
                <button type="submit" className="w-full rounded-lg bg-[#0D2F26] py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
                  {locale === 'ar' ? 'إضافة للمتجر' : 'Publier'}
                </button>
              </form>
            </div>
          )}

          {/* INVENTORY */}
          {tab === 'inventory' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!adjProdId) return;
                  onAdjustStock(adjProdId, Number(adjDelta), adjReason);
                }}
                className="space-y-3 rounded-xl border border-[#0D2F26]/10 bg-white p-5 lg:col-span-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]"
              >
                <h3 className="text-sm font-semibold">{locale === 'ar' ? 'تعديل المخزون' : 'Ajustement de stock'}</h3>
                <select value={adjProdId} onChange={(e) => setAdjProdId(e.target.value)} className="w-full rounded-lg border border-[#0D2F26]/15 bg-white px-3 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#0B1714]">
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name[locale]} ({p.stockQty})
                    </option>
                  ))}
                </select>
                <input type="number" value={adjDelta} onChange={(e) => setAdjDelta(e.target.value)} className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dz-tabular dark:border-[#C9A86C]/20" />
                <input value={adjReason} onChange={(e) => setAdjReason(e.target.value)} className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm dark:border-[#C9A86C]/20" />
                <button type="submit" className="w-full rounded-lg bg-[#0D2F26] py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
                  {locale === 'ar' ? 'تسجيل الحركة' : 'Appliquer'}
                </button>
              </form>

              <div className="overflow-x-auto rounded-xl border border-[#0D2F26]/10 bg-white lg:col-span-8 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <table className="w-full text-xs">
                  <thead className="border-b border-[#0D2F26]/10 text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]">
                    <tr>
                      <th className="px-4 py-3 text-start">Produit</th>
                      <th className="px-4 py-3 text-start">Motif</th>
                      <th className="px-4 py-3 text-end">Delta</th>
                      <th className="px-4 py-3 text-end">Après</th>
                      <th className="px-4 py-3 text-end">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {movements.map((m) => (
                      <tr key={m.id}>
                        <td className="px-4 py-3 font-medium">{m.productName}</td>
                        <td className="px-4 py-3 text-[#52615B] dark:text-[#A6B4AD]">{m.reason}</td>
                        <td className={`px-4 py-3 text-end font-mono dz-tabular font-semibold ${m.delta >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                          {m.delta >= 0 ? `+${m.delta}` : m.delta}
                        </td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular">{m.stockAfter}</td>
                        <td className="px-4 py-3 text-end font-mono text-[#52615B]">{m.at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 58 WILAYAS SHIPPING */}
          {tab === 'shipping' && (
            <div className="space-y-4">
              <input
                value={wilayaSearch}
                onChange={(e) => setWilayaSearch(e.target.value)}
                placeholder={locale === 'ar' ? 'ابحث برقم أو اسم الولاية...' : 'Filtrer parmi les 58 wilayas (code ou nom)...'}
                className="w-full max-w-md rounded-lg border border-[#0D2F26]/15 bg-white px-4 py-2.5 text-sm dark:border-[#C9A86C]/20 dark:bg-[#11221D]"
              />
              <div className="overflow-x-auto rounded-xl border border-[#0D2F26]/10 bg-white dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <table className="w-full text-xs">
                  <thead className="border-b border-[#0D2F26]/10 text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]">
                    <tr>
                      <th className="px-4 py-3 text-start">Code</th>
                      <th className="px-4 py-3 text-start">Wilaya (FR / AR)</th>
                      <th className="px-4 py-3 text-end">Domicile (DA)</th>
                      <th className="px-4 py-3 text-end">Bureau (DA)</th>
                      <th className="px-4 py-3 text-end">Gratuit dès</th>
                      <th className="px-4 py-3 text-center">Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {filteredWilayas.map((w) => (
                      <tr key={w.id}>
                        <td className="px-4 py-2 font-mono">{w.code}</td>
                        <td className="px-4 py-2 font-medium">{w.nameFr} · {w.nameAr}</td>
                        <td className="px-4 py-2 text-end">
                          <input
                            type="number"
                            value={w.homeFee}
                            onChange={(e) => onUpdateWilaya(w.id, { homeFee: Number(e.target.value) })}
                            className="w-24 rounded border border-[#0D2F26]/15 bg-transparent px-2 py-1 text-end font-mono dz-tabular dark:border-[#C9A86C]/20"
                          />
                        </td>
                        <td className="px-4 py-2 text-end">
                          <input
                            type="number"
                            value={w.officeFee}
                            onChange={(e) => onUpdateWilaya(w.id, { officeFee: Number(e.target.value) })}
                            className="w-24 rounded border border-[#0D2F26]/15 bg-transparent px-2 py-1 text-end font-mono dz-tabular dark:border-[#C9A86C]/20"
                          />
                        </td>
                        <td className="px-4 py-2 text-end font-mono dz-tabular">{formatDzd(w.freeThreshold, locale)}</td>
                        <td className="px-4 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={w.isActive}
                            onChange={(e) => onUpdateWilaya(w.id, { isActive: e.target.checked })}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="overflow-x-auto rounded-xl border border-[#0D2F26]/10 bg-white lg:col-span-8 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#0D2F26]/10 text-xs text-[#52615B] dark:border-[#C9A86C]/15 dark:text-[#A6B4AD]">
                    <tr>
                      <th className="px-4 py-3 text-start">Code</th>
                      <th className="px-4 py-3 text-end">Valeur</th>
                      <th className="px-4 py-3 text-end">Min.</th>
                      <th className="px-4 py-3 text-end">Utilisé</th>
                      <th className="px-4 py-3 text-end">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                    {coupons.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular">
                          {c.type === 'percent' ? `${c.value}%` : formatDzd(c.value, locale)}
                        </td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular">{formatDzd(c.minOrder, locale)}</td>
                        <td className="px-4 py-3 text-end font-mono dz-tabular">{c.usedCount}/{c.usageLimit}</td>
                        <td className="px-4 py-3 text-end">
                          <button type="button" onClick={() => onToggleCoupon(c.id)} className="text-xs font-medium text-[#A5824B] hover:underline cursor-pointer">
                            {c.isActive ? 'Actif' : 'Inactif'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!couponCode.trim()) return;
                  onCreateCoupon({
                    id: `c-${Date.now()}`,
                    code: couponCode.trim().toUpperCase(),
                    type: couponType,
                    value: Number(couponValue) || 10,
                    minOrder: 3000,
                    usageLimit: 100,
                    usedCount: 0,
                    expiresAt: '2027-12-31',
                    isActive: true,
                  });
                  setCouponCode('');
                }}
                className="space-y-3 rounded-xl border border-[#0D2F26]/10 bg-white p-5 lg:col-span-4 dark:border-[#C9A86C]/15 dark:bg-[#11221D]"
              >
                <h3 className="text-sm font-semibold">Créer un coupon</h3>
                <input required value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="CODE2027" className="w-full rounded-lg border border-[#0D2F26]/15 bg-transparent px-3 py-2 text-sm font-mono dark:border-[#C9A86C]/20" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={couponType} onChange={(e) => setCouponType(e.target.value as 'percent' | 'fixed')} className="rounded-lg border border-[#0D2F26]/15 bg-white px-2.5 py-2 text-sm dark:border-[#C9A86C]/20 dark:bg-[#0B1714]">
                    <option value="percent">%</option>
                    <option value="fixed">DA</option>
                  </select>
                  <input type="number" value={couponValue} onChange={(e) => setCouponValue(e.target.value)} className="rounded-lg border border-[#0D2F26]/15 bg-transparent px-2.5 py-2 text-sm dz-tabular dark:border-[#C9A86C]/20" />
                </div>
                <button type="submit" className="w-full rounded-lg bg-[#0D2F26] py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
                  Ajouter
                </button>
              </form>
            </div>
          )}

          {/* REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0D2F26]/10 bg-white p-5 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                  <div>
                    <p className="text-sm font-semibold">
                      {r.authorName} · {r.rating}/5 · <span className="text-xs font-normal text-[#52615B] dark:text-[#A6B4AD]">{r.status}</span>
                    </p>
                    <p className="mt-1 text-sm text-[#52615B] dark:text-[#A6B4AD]">{r.comment}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onModerateReview(r.id, 'approved')} className="rounded-lg bg-[#0D2F26] px-3 py-1.5 text-xs text-[#FAF8F4] cursor-pointer">
                      Approuver
                    </button>
                    <button type="button" onClick={() => onModerateReview(r.id, 'rejected')} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-700 dark:border-red-800 dark:text-red-400 cursor-pointer">
                      Rejeter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ZELLIGE THEME & HOMEPAGE EDITOR */}
          {tab === 'theme' && (
            <div className="max-w-3xl space-y-6 rounded-xl border border-[#0D2F26]/10 bg-white p-6 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Motifs géométriques Zellige algérien</h2>
                  <p className="text-xs text-[#52615B] dark:text-[#A6B4AD]">Les modifications sont appliquées instantanément à la boutique.</p>
                </div>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.zellige.enabled}
                    onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, enabled: e.target.checked } })}
                  />
                  Actif
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {(['none', 'tlemcen_star', 'maghrebi_diamond', 'andalus_scallop', 'zellige_cross'] as ZelligePatternId[]).map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, pattern: pat } })}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                      settings.zellige.pattern === pat
                        ? 'border-[#0D2F26] bg-[#0D2F26] text-[#FAF8F4] dark:border-[#C9A86C] dark:bg-[#C9A86C] dark:text-[#0B1714]'
                        : 'border-[#0D2F26]/15 dark:border-[#C9A86C]/20'
                    }`}
                  >
                    {pat.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  Opacité ({Math.round(settings.zellige.opacity * 100)}%)
                  <input
                    type="range"
                    min="0.02"
                    max="0.22"
                    step="0.01"
                    value={settings.zellige.opacity}
                    onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, opacity: Number(e.target.value) } })}
                    className="mt-2 w-full"
                  />
                </label>
                <label className="block text-xs">
                  Taille du motif ({settings.zellige.scale} px)
                  <input
                    type="range"
                    min="48"
                    max="140"
                    step="4"
                    value={settings.zellige.scale}
                    onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, scale: Number(e.target.value) } })}
                    className="mt-2 w-full"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.zellige.heroEnabled} onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, heroEnabled: e.target.checked } })} />
                  Section Hero
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.zellige.featuredEnabled} onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, featuredEnabled: e.target.checked } })} />
                  Section Catalogue
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={settings.zellige.heritageEnabled} onChange={(e) => onUpdateSettings({ ...settings, zellige: { ...settings.zellige, heritageEnabled: e.target.checked } })} />
                  Section Héritage
                </label>
              </div>

              <div>
                <label className="inline-flex items-center gap-2 rounded-lg border border-[#0D2F26]/20 px-4 py-2 text-xs font-medium cursor-pointer dark:border-[#C9A86C]/30">
                  <Upload className="h-3.5 w-3.5" />
                  Importer un motif SVG / PNG personnalisé
                  <input type="file" accept="image/svg+xml,image/png" className="hidden" onChange={handleCustomPatternUpload} />
                </label>
              </div>
            </div>
          )}

          {/* STAFF & ACTIVITY LOGS */}
          {tab === 'staff' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#0D2F26]/10 bg-white p-6 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <h2 className="mb-4 text-sm font-semibold">Équipe & rôles initiaux (7)</h2>
                <div className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                  {staff.map((st) => (
                    <div key={st.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-medium">{st.name}</p>
                        <p className="text-[#52615B] dark:text-[#A6B4AD]">{st.email}</p>
                      </div>
                      <span className="font-mono text-[#A5824B]">{ROLE_LABELS[st.role]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#0D2F26]/10 bg-white p-6 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
                <h2 className="mb-4 text-sm font-semibold">Journal d’activité</h2>
                <div className="divide-y divide-[#0D2F26]/8 dark:divide-[#C9A86C]/12">
                  {logs.map((l) => (
                    <div key={l.id} className="py-3 text-xs">
                      <p className="font-medium">{l.action} · {l.target}</p>
                      <p className="text-[#52615B] dark:text-[#A6B4AD]">{l.actor} ({l.role}) · {l.at}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BACKUP & RESTORE */}
          {tab === 'backup' && (
            <div className="max-w-2xl space-y-5 rounded-xl border border-[#0D2F26]/10 bg-white p-6 dark:border-[#C9A86C]/15 dark:bg-[#11221D]">
              <h2 className="text-base font-semibold">Sauvegarde et restauration</h2>
              <p className="text-sm text-[#52615B] dark:text-[#A6B4AD]">
                Dans le package PHP 8.2+, les dumps SQL vérifiés SHA-256 sont stockés dans <code className="font-mono text-xs">/storage/backups/</code> (protégé HTTP 403). Ici vous pouvez exporter ou restaurer l’instantané complet de l’aperçu.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={onExportBackup} className="inline-flex items-center gap-2 rounded-lg bg-[#0D2F26] px-5 py-2.5 text-sm font-medium text-[#FAF8F4] dark:bg-[#C9A86C] dark:text-[#0B1714] cursor-pointer">
                  <Download className="h-4 w-4" />
                  Télécharger sauvegarde JSON
                </button>
                <label className="inline-flex items-center gap-2 rounded-lg border border-[#0D2F26]/20 px-5 py-2.5 text-sm font-medium cursor-pointer dark:border-[#C9A86C]/30">
                  <Upload className="h-4 w-4" />
                  Restaurer une sauvegarde
                  <input
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const ok = onRestoreBackup(String(reader.result ?? ''));
                        setRestoreMsg(ok ? 'Sauvegarde restaurée avec succès.' : 'Fichier JSON invalide.');
                      };
                      reader.readAsText(f);
                    }}
                  />
                </label>
              </div>
              {restoreMsg && <p className="text-xs font-medium text-[#A5824B]">{restoreMsg}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
