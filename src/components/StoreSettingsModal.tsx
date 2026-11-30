import { Settings, X } from 'lucide-react';
import { useState } from 'react';
import type { StoreSettings } from '../types';
import { Modal } from './ui/Modal';

interface StoreSettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: StoreSettings;
  onSave: (patch: Partial<StoreSettings>) => void;
}

export function StoreSettingsModal({
  open,
  onClose,
  settings,
  onSave,
}: StoreSettingsModalProps) {
  const [closedMessage, setClosedMessage] = useState(settings.closedMessage);
  const [pixKey, setPixKey] = useState(settings.pixKey);
  const [promoBanner, setPromoBanner] = useState(settings.promoBanner);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      closedMessage:
        closedMessage.trim() ||
        'No momento estamos fechados. Voltamos em breve!',
      pixKey: pixKey.trim(),
      promoBanner: promoBanner.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="sheet"
      maxWidthClass="max-w-lg"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-h-[90dvh] flex flex-col shadow-2xl border-t-2 sm:border-2 border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#4BBBC2]" />
            Configurações da Loja
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 space-y-4">
          <div>
            <label
              htmlFor="settings-pix-key"
              className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Chave Pix (opcional)
            </label>
            <input
              id="settings-pix-key"
              type="text"
              placeholder="Ex: 27996327611 ou e-mail/CPF"
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              className="w-full text-base p-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Quando preenchida, aparece com botão &quot;Copiar Pix&quot; no
              carrinho do cliente.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-promo-banner"
              className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Aviso / Promoção do Dia (opcional)
            </label>
            <input
              id="settings-promo-banner"
              type="text"
              placeholder="Ex: Promoção: leve 5 Chup-Chups por R$ 22! Aceitamos encomendas para festas."
              value={promoBanner}
              onChange={(e) => setPromoBanner(e.target.value)}
              className="w-full text-base p-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Deixe em branco se não quiser mostrar nenhum banner no catálogo.
            </p>
          </div>

          <div>
            <label
              htmlFor="settings-closed-message"
              className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Mensagem quando a loja estiver fechada
            </label>
            <input
              id="settings-closed-message"
              type="text"
              value={closedMessage}
              onChange={(e) => setClosedMessage(e.target.value)}
              className="w-full text-base p-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-[#4BBBC2] focus:outline-none"
            />
          </div>
        </div>

        <div className="shrink-0 grid grid-cols-2 gap-3 px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] py-3.5 rounded-2xl font-bold text-base bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 active:scale-95 transition-all touch-manipulation"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[52px] py-3.5 rounded-2xl font-extrabold text-base bg-emerald-600 hover:bg-emerald-700 text-white shadow-md active:scale-95 transition-all touch-manipulation"
          >
            Salvar
          </button>
        </div>
      </form>
    </Modal>
  );
}
