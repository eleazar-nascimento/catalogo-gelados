import { Check, Copy, X } from 'lucide-react';
import { useState } from 'react';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { Modal } from '../../components/ui/Modal';
import { useCartStore } from '../../store/useCartStore';

interface WhatsAppPreviewModalProps {
  pixKey: string;
}

export function WhatsAppPreviewModal({ pixKey }: WhatsAppPreviewModalProps) {
  const whatsappModal = useCartStore((s) => s.whatsappModal);
  const closeWhatsAppModal = useCartStore((s) => s.closeWhatsAppModal);

  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [pixCopiedFeedback, setPixCopiedFeedback] = useState(false);

  const copyMessageToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(whatsappModal.message);
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 3000);
    } catch {
      setCopiedFeedback(false);
    }
  };

  const copyPixToClipboard = async () => {
    if (!pixKey) return;
    try {
      await navigator.clipboard.writeText(pixKey);
      setPixCopiedFeedback(true);
      setTimeout(() => setPixCopiedFeedback(false), 3000);
    } catch {
      setPixCopiedFeedback(false);
    }
  };

  const openWhatsAppApp = () => {
    const encoded = encodeURIComponent(whatsappModal.message);
    const phone = whatsappModal.targetPhone || '';
    const url = phone
      ? `https://wa.me/${phone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal
      open={whatsappModal.open}
      onClose={closeWhatsAppModal}
      maxWidthClass="max-w-lg"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full p-6 shadow-2xl border-2 border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {whatsappModal.title}
          </h3>
          <button
            type="button"
            onClick={closeWhatsAppModal}
            aria-label="Fechar janela"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-900 rounded-2xl p-4 max-h-72 overflow-y-auto whitespace-pre-wrap text-sm sm:text-base text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
          {whatsappModal.message}
        </div>

        {whatsappModal.showPixCopy && pixKey && (
          <button
            type="button"
            onClick={() => void copyPixToClipboard()}
            className="w-full mt-3 min-h-[48px] py-3 px-4 rounded-2xl font-bold text-sm sm:text-base bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 flex items-center justify-center gap-2 active:scale-95 transition-all touch-manipulation"
          >
            {pixCopiedFeedback ? (
              <>
                <Check className="w-5 h-5" />
                Chave Pix copiada!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copiar Chave Pix ({pixKey})
              </>
            )}
          </button>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => void copyMessageToClipboard()}
            className="min-h-[56px] py-4 px-4 rounded-2xl font-bold text-base bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white flex items-center justify-center gap-2 active:scale-95 transition-all touch-manipulation"
          >
            {copiedFeedback ? (
              <>
                <Check className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                Texto Copiado!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copiar Texto
              </>
            )}
          </button>

          <button
            type="button"
            onClick={openWhatsAppApp}
            className="min-h-[56px] py-4 px-4 rounded-2xl font-extrabold text-base bg-[#25D366] hover:bg-[#1FB858] active:scale-95 text-white flex items-center justify-center gap-2 shadow-md transition-all touch-manipulation"
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            Abrir WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
}
