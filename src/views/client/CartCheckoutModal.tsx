import { Check, Copy, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Modal } from '../../components/ui/Modal';
import type {
  CartItem,
  DeliveryMethod,
  PaymentMethod,
} from '../../domain/entities/catalog';
import {
  buildClientOrderWhatsAppMessage,
  formatBRL,
} from '../../domain/rules/catalogRules';
import { useCartStore } from '../../store/useCartStore';

interface CartCheckoutModalProps {
  items: CartItem[];
  storeName: string;
  ownerName: string;
  pixKey: string;
  whatsappPhone: string;
}

export function CartCheckoutModal({
  items,
  storeName,
  ownerName,
  pixKey,
  whatsappPhone,
}: CartCheckoutModalProps) {
  const isCartOpen = useCartStore((s) => s.isCartOpen);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const checkout = useCartStore((s) => s.checkout);
  const updateCheckout = useCartStore((s) => s.updateCheckout);
  const updateCart = useCartStore((s) => s.updateCart);
  const openWhatsAppModal = useCartStore((s) => s.openWhatsAppModal);

  const [pixCopied, setPixCopied] = useState(false);

  const totalCount = items.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = items.reduce(
    (acc, item) => acc + item.price * item.qty,
    0,
  );

  const copyPix = async () => {
    if (!pixKey) return;
    try {
      await navigator.clipboard.writeText(pixKey);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 3000);
    } catch {
      setPixCopied(false);
    }
  };

  const handleSendOrder = () => {
    if (items.length === 0) return;
    const message = buildClientOrderWhatsAppMessage({
      items,
      checkout,
      storeName,
    });
    setCartOpen(false);
    openWhatsAppModal({
      title: 'Seu Pedido Pronto para o WhatsApp',
      message,
      targetPhone: whatsappPhone,
      showPixCopy: checkout.paymentMethod === 'pix' && Boolean(pixKey),
    });
  };

  return (
    <Modal
      open={isCartOpen}
      onClose={() => setCartOpen(false)}
      variant="sheet"
      maxWidthClass="max-w-lg"
    >
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-h-[92dvh] flex flex-col shadow-2xl border-t-2 sm:border-2 border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#3CAAB2]" />
            Seu Pedido ({totalCount} itens)
          </h3>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Fechar carrinho"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 space-y-4">
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <span className="text-2xl shrink-0">{item.emoji}</span>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {item.qty}x {formatBRL(item.price)} ={' '}
                      <strong className="text-slate-900 dark:text-white">
                        {formatBRL(item.qty * item.price)}
                      </strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCart(item, -1)}
                    className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white flex items-center justify-center font-bold active:scale-95 transition-all touch-manipulation"
                  >
                    -
                  </button>
                  <span className="font-extrabold w-5 text-center text-slate-900 dark:text-white">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCart(item, 1)}
                    disabled={item.qty >= item.stock}
                    className="w-9 h-9 rounded-lg bg-[#3CAAB2] text-white flex items-center justify-center font-bold disabled:bg-slate-300 dark:disabled:bg-slate-700 active:scale-95 transition-all touch-manipulation"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
            <div>
              <label
                htmlFor="checkout-customer-name"
                className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1"
              >
                Seu nome
              </label>
              <input
                id="checkout-customer-name"
                type="text"
                placeholder="Ex: Maria, João..."
                value={checkout.customerName}
                onChange={(e) =>
                  updateCheckout({ customerName: e.target.value })
                }
                className="w-full text-sm sm:text-base p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
              />
            </div>

            <div>
              <p className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Como prefere receber?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['retirada', 'Retirar no local'],
                    ['entrega', 'Entrega'],
                  ] as [DeliveryMethod, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => updateCheckout({ deliveryMethod: val })}
                    className={`py-2.5 px-3 rounded-xl font-bold text-sm border-2 transition-all active:scale-95 touch-manipulation ${
                      checkout.deliveryMethod === val
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {checkout.deliveryMethod === 'entrega' && (
                <input
                  type="text"
                  placeholder="Endereço e ponto de referência"
                  value={checkout.address}
                  onChange={(e) => updateCheckout({ address: e.target.value })}
                  className="w-full mt-2 text-sm sm:text-base p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
                />
              )}
            </div>

            <div>
              <p className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                Forma de pagamento
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['pix', 'Pix'],
                    ['dinheiro', 'Dinheiro'],
                    ['cartao', 'Cartão'],
                  ] as [PaymentMethod, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => updateCheckout({ paymentMethod: val })}
                    className={`py-2.5 px-2 rounded-xl font-bold text-sm border-2 transition-all active:scale-95 touch-manipulation ${
                      checkout.paymentMethod === val
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {checkout.paymentMethod === 'dinheiro' && (
                <input
                  type="text"
                  placeholder="Precisa de troco para quanto? (opcional)"
                  value={checkout.changeFor}
                  onChange={(e) =>
                    updateCheckout({ changeFor: e.target.value })
                  }
                  className="w-full mt-2 text-sm sm:text-base p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
                />
              )}

              {checkout.paymentMethod === 'pix' && pixKey && (
                <div className="mt-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      Chave Pix da {ownerName}
                    </p>
                    <p className="text-sm font-mono font-bold text-slate-900 dark:text-white truncate">
                      {pixKey}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyPix()}
                    className="shrink-0 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all touch-manipulation"
                  >
                    {pixCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar Pix
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-lg font-extrabold mb-3">
            <span className="text-slate-800 dark:text-slate-200">
              Total estimado:
            </span>
            <span className="text-2xl text-emerald-700 dark:text-emerald-400">
              {formatBRL(totalPrice)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSendOrder}
            className="w-full py-4 rounded-2xl bg-[#25D366] hover:bg-[#1FB858] active:scale-95 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 shadow-lg transition-all touch-manipulation"
          >
            <WhatsAppIcon className="w-6 h-6 shrink-0" />
            Enviar Pedido no WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
}
