import { Check, Copy, Printer, QrCode, X } from 'lucide-react';
import { useState } from 'react';
import { Modal } from './ui/Modal';

interface QrCodeModalProps {
  open: boolean;
  onClose: () => void;
  storeName: string;
  ownerName: string;
}

export function QrCodeModal({
  open,
  onClose,
  storeName,
  ownerName,
}: QrCodeModalProps) {
  const [copied, setCopied] = useState(false);
  const catalogUrl = `${window.location.origin}/`;
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(catalogUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(catalogUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=520,height=720');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <!doctype html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8" />
          <title>QR Code — ${storeName}</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: #fff;
            }
            .card {
              border: 4px solid #4BBBC2;
              border-radius: 28px;
              padding: 32px;
              text-align: center;
              max-width: 360px;
            }
            img.logo { width: 92px; height: 92px; border-radius: 999px; }
            h1 { margin: 12px 0 4px; font-size: 26px; color: #0f172a; }
            p { margin: 0 0 18px; color: #475569; font-size: 15px; }
            img.qr { width: 240px; height: 240px; border: 2px solid #e2e8f0; border-radius: 16px; }
            .url { margin-top: 14px; font-size: 13px; color: #0f766e; font-weight: 700; word-break: break-all; }
          </style>
        </head>
        <body>
          <div class="card">
            <img class="logo" src="${window.location.origin}/dulka-logo.svg" alt="${storeName}" />
            <h1>${storeName}</h1>
            <p>Aponte a câmera para ver os sabores disponíveis agora • ${ownerName}</p>
            <img class="qr" src="${qrSrc}" alt="QR Code do Catálogo" />
            <div class="url">${catalogUrl.replace(/^https?:\/\//, '')}</div>
          </div>
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full p-6 shadow-2xl border-2 border-slate-200 dark:border-slate-800 text-center">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-6 h-6 text-[#4BBBC2]" />
            QR Code do Catálogo
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar QR Code"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          Imprima e cole no freezer, portão ou sacolinha para os clientes verem
          o estoque ao vivo!
        </p>

        <div className="bg-white p-4 rounded-2xl border-2 border-[#4BBBC2]/40 inline-block shadow-inner">
          <img
            src={qrSrc}
            alt={`QR Code para ${catalogUrl}`}
            className="w-56 h-56 mx-auto rounded-lg"
          />
        </div>

        <p className="text-xs font-bold text-[#2A7C84] dark:text-[#66D1D8] mt-3 break-all">
          {catalogUrl}
        </p>

        <div className="grid grid-cols-2 gap-3 mt-5">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="min-h-[52px] py-3 px-4 rounded-2xl font-bold text-sm sm:text-base bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white flex items-center justify-center gap-2 active:scale-95 transition-all touch-manipulation"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" />
                Copiar Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[52px] py-3 px-4 rounded-2xl font-extrabold text-sm sm:text-base bg-[#3CAAB2] hover:bg-[#31939A] text-white flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all touch-manipulation"
          >
            <Printer className="w-5 h-5" />
            Imprimir Placa
          </button>
        </div>
      </div>
    </Modal>
  );
}
