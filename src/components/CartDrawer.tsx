import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useParkentFirebase } from '../context/ParkentFirebaseContext';
import { StoreProduct } from '../data/parkentData';
import { formatUzs } from './StoreSection';
import { ResilientImage } from './ResilientImage';

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

const TIER1_MAX = 75000;
const TIER1_FEE = 10000;
const TIER2_MAX = 350000;
const TIER2_FEE = 5000;

function getDeliveryCost(subtotal: number, itemCount: number): number {
  if (itemCount === 0 || subtotal > TIER2_MAX) {
    return 0;
  }
  if (subtotal <= TIER1_MAX) {
    return TIER1_FEE;
  }
  return TIER2_FEE;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart
}: CartDrawerProps) {
  const { user, signInWithGoogle, createOrder } = useParkentFirebase();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    customerName: string;
    address: string;
  } | null>(null);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryCost = getDeliveryCost(subtotal, items.length);
  const total = subtotal + deliveryCost;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      try {
        await signInWithGoogle();
      } catch {
        setFormError('Buyurtmani saqlash uchun Google hisobingiz bilan kiring.');
      }
      return;
    }

    if (customerName.trim().length < 2) {
      setFormError('Iltimos, ismingizni kiriting.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9) {
      setFormError('Telefon raqamingizni to\'g\'ri kiriting.');
      return;
    }
    if (address.trim().length < 4) {
      setFormError('Parkent bo\'ylab yetkazib berish manzilini kiriting.');
      return;
    }

    const orderNumber = `PK-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmitting(true);
    try {
      await createOrder({
        orderNumber,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        paymentMethod,
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity
        })),
        subtotal,
        deliveryCost,
        total
      });
      setConfirmedOrder({
        orderNumber,
        total,
        customerName: customerName.trim(),
        address: address.trim()
      });
      onClearCart();
    } catch {
      setFormError('Buyurtmani yuborishda xatolik yuz berdi. Qayta urinib ko\'ring.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmedOrder(null);
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Xarid savati"
      onClick={resetAndClose}
    >
      <aside
        className="bg-white w-full max-w-md h-full flex flex-col border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg font-semibold text-slate-900">Savat</h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Savatni yopish"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedOrder ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <h3 className="text-xl font-semibold text-slate-900">
                Buyurtma #{confirmedOrder.orderNumber} tasdiqlandi
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Rahmat, <span className="font-medium text-slate-900">{confirmedOrder.customerName}</span>!
                Buyurtmangiz bazaga saqlandi va{' '}
                <span className="font-medium text-slate-900">{confirmedOrder.address}</span> manziliga
                yetkaziladi.
              </p>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm flex items-center justify-between">
                <span className="text-slate-600">Jami summa:</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatUzs(confirmedOrder.total)}
                </span>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg whitespace-nowrap"
              >
                Platformaga qaytish
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-base font-medium text-slate-900">
                Savatingiz hozircha bo'sh
              </p>
              <p className="text-sm text-slate-500">
                Parkent veb-do'konidan oziq-ovqat, asal, elektronika yoki boshqa mahsulotlarni tanlang.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-slate-200">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 first:pt-0 flex gap-3.5">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <ResilientImage
                        src={product.image}
                        alt={product.imageAlt || product.name}
                        fallbackTitle={product.name}
                        illustrationKey={product.illustrationKey}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">
                          {product.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`${product.name} o'chirish`}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">{product.unit}</p>
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-200 rounded-md bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label="Kamaytirish"
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label="Ko'paytirish"
                            className="p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatUzs(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Mahsulotlar:</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatUzs(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Yetkazib berish:</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {deliveryCost === 0 ? 'Bepul' : formatUzs(deliveryCost)}
                  </span>
                </div>
                {subtotal <= TIER1_MAX ? (
                  <p className="text-xs text-emerald-700 pt-1">
                    {formatUzs(TIER1_MAX)} gacha yetkazish — {formatUzs(TIER1_FEE)}, {formatUzs(TIER2_MAX)} gacha — {formatUzs(TIER2_FEE)}, {formatUzs(TIER2_MAX)} dan yuqorisi bepul.
                  </p>
                ) : subtotal <= TIER2_MAX ? (
                  <p className="text-xs text-emerald-700 pt-1">
                    {formatUzs(TIER2_MAX)} gacha yetkazish — {formatUzs(TIER2_FEE)}. {formatUzs(TIER2_MAX)} dan yuqori xaridlar uchun yetkazib berish bepul.
                  </p>
                ) : null}
                <div className="flex justify-between pt-2 border-t border-slate-200 font-semibold text-slate-900">
                  <span>Jami:</span>
                  <span className="font-mono tabular-nums">{formatUzs(total)}</span>
                </div>
              </div>

              <form onSubmit={(e) => void handleCheckout(e)} className="space-y-3.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Buyurtmani rasmiylashtirish
                </h3>
                {formError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Ismingiz
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Masalan: Jasur Toshmatov"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Telefon raqam
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-slate-700 mb-1">
                    Parkent bo'ylab manzil (Mahalla / ko'cha)
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Masalan: Markaziy ko'cha, 14-uy"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                      paymentMethod === 'cash'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Naqd pul (yetkazganda)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                      paymentMethod === 'card'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Karta orqali
                  </button>
                </div>

                {!user ? (
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                  >
                    Google orqali kirib buyurtma berish
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap inline-flex items-center justify-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Buyurtma berish · {formatUzs(total)}
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
