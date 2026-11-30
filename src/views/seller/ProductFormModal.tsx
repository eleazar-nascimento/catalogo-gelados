import { Camera, Loader2, Star, X } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import type { IconGroup } from '../../constants/catalog';
import {
  FLAVOR_THEMES,
  ICON_GROUPS,
  PRODUCT_CATEGORIES,
} from '../../constants/catalog';
import type {
  FlavorThemeKey,
  Product,
  ProductFormState,
} from '../../domain/entities/catalog';
import {
  isMultiIcon,
  suggestIconAndTheme,
} from '../../domain/rules/catalogRules';
import { uploadProductImage } from '../../lib/imageUpload';

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'Chup-Chup',
  price: '3,00',
  stock: '10',
  emoji: '🍓',
  theme: 'rose',
  description: '',
  featured: false,
  imageUrl: '',
};

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (form: ProductFormState, editingProduct: Product | null) => void;
}

const buildInitialForm = (editingProduct: Product | null): ProductFormState =>
  editingProduct
    ? {
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price.toFixed(2).replace('.', ','),
        stock: String(editingProduct.stock),
        emoji: editingProduct.emoji,
        theme: editingProduct.theme,
        description: editingProduct.description ?? '',
        featured: Boolean(editingProduct.featured),
        imageUrl: editingProduct.imageUrl ?? '',
      }
    : EMPTY_FORM;

export function ProductFormModal({
  open,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormState>(() =>
    buildInitialForm(editingProduct),
  );
  const [activeIconGroup, setActiveIconGroup] = useState<IconGroup['id']>(() =>
    editingProduct && !isMultiIcon(editingProduct.emoji) ? 'fruits' : 'combos',
  );
  const [hasManualIcon, setHasManualIcon] = useState(Boolean(editingProduct));
  const [hasManualTheme, setHasManualTheme] = useState(Boolean(editingProduct));
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFlavorNameChange = (name: string) => {
    setForm((prev) => {
      const next = { ...prev, name };
      if (!editingProduct && (!hasManualIcon || !hasManualTheme)) {
        const suggestion = suggestIconAndTheme(name);
        if (suggestion) {
          if (!hasManualIcon) next.emoji = suggestion.emoji;
          if (!hasManualTheme) next.theme = suggestion.theme;
        }
      }
      return next;
    });
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setIsUploadingImage(true);
    try {
      const key = editingProduct?.id || form.name || 'sabor';
      const url = await uploadProductImage(file, key);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Não foi possível enviar a foto.',
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form, editingProduct);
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
        className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl w-full max-h-[92dvh] flex flex-col shadow-2xl border-t-2 sm:border-2 border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {editingProduct ? 'Editar Sabor' : 'Cadastrar Novo Sabor'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0 transition-colors touch-manipulation"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-4 space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="product-form-name"
              className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Nome do Sabor
            </label>
            <input
              id="product-form-name"
              type="text"
              required
              placeholder="Ex: Morango com Ninho, Floresta Negra..."
              value={form.name}
              onChange={(e) => handleFlavorNameChange(e.target.value)}
              className="w-full text-base sm:text-lg p-3.5 sm:p-4 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-slate-900 dark:focus:border-[#4BBBC2] focus:outline-none transition-colors"
            />
            {!editingProduct && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                O ícone e a cor são sugeridos conforme o nome, mas você pode
                trocar abaixo.
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="product-form-description"
              className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Descrição curta / Aviso (opcional)
            </label>
            <input
              id="product-form-description"
              type="text"
              maxLength={90}
              placeholder="Ex: Cremoso com Nutella original • Contém leite"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full text-sm sm:text-base p-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-slate-900 dark:focus:border-[#4BBBC2] focus:outline-none transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({ ...prev, featured: !prev.featured }))
            }
            className={`w-full p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all active:scale-[0.99] touch-manipulation ${
              form.featured
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-950 dark:text-amber-200'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 text-left">
              <Star
                className={`w-5 h-5 shrink-0 ${
                  form.featured
                    ? 'text-amber-500 fill-amber-400'
                    : 'text-slate-400'
                }`}
              />
              <div>
                <p className="font-bold text-sm sm:text-base leading-tight">
                  Destaque / Novidade
                </p>
                <p className="text-xs opacity-75">
                  Aparece primeiro com selo ⭐ no catálogo
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                form.featured
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {form.featured ? 'Sim' : 'Não'}
            </span>
          </button>

          <div className="min-w-0">
            <p className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Tipo (Categoria)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setForm({ ...form, category: cat })}
                  className={`py-3 px-1.5 sm:px-2 rounded-xl font-bold text-xs sm:text-base border-2 text-center truncate transition-all active:scale-95 touch-manipulation ${
                    form.category === cat
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 min-w-0">
            <div className="min-w-0">
              <label
                htmlFor="product-form-price"
                className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Preço (R$)
              </label>
              <input
                id="product-form-price"
                type="text"
                inputMode="decimal"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full text-lg sm:text-xl font-bold p-3.5 sm:p-4 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-[#4BBBC2] focus:outline-none transition-colors"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="product-form-stock"
                className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Quantidade
              </label>
              <input
                id="product-form-stock"
                type="number"
                inputMode="numeric"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full text-lg sm:text-xl font-bold p-3.5 sm:p-4 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-slate-900 dark:focus:border-[#4BBBC2] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="min-w-0">
            <p className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Foto do Sabor (opcional)
            </p>
            <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3.5">
              {form.imageUrl ? (
                <div className="flex items-center gap-3.5">
                  <img
                    src={form.imageUrl}
                    alt="Prévia da foto do sabor"
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <label className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all touch-manipulation">
                      {isUploadingImage ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Otimizando...
                        </>
                      ) : (
                        <>
                          <Camera className="w-4 h-4" />
                          Trocar foto
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingImage}
                        onChange={(e) => void handleImageFileChange(e)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, imageUrl: '' }))
                      }
                      className="w-full py-1.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      Remover foto (usar apenas ícone)
                    </button>
                  </div>
                </div>
              ) : (
                <label className="w-full min-h-[56px] px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 hover:border-[#4BBBC2] text-slate-800 dark:text-slate-100 font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-pointer active:scale-95 transition-all touch-manipulation">
                  {isUploadingImage ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-[#4BBBC2]" />
                      Otimizando e enviando foto...
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5 text-[#4BBBC2]" />
                      Tirar ou escolher foto
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingImage}
                    onChange={(e) => void handleImageFileChange(e)}
                    className="sr-only"
                  />
                </label>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 text-center">
                A foto é comprimida automaticamente (~50 KB) para carregar
                rápido e economizar espaço.
              </p>
              {uploadError && (
                <p className="text-xs font-bold text-red-600 dark:text-red-400 mt-1.5 text-center">
                  {uploadError}
                </p>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
                Ícone do Sabor
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Prévia:
                </span>
                <span
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-700 leading-none transition-all ${
                    isMultiIcon(form.emoji)
                      ? 'text-lg tracking-tighter'
                      : 'text-2xl'
                  } ${FLAVOR_THEMES[form.theme].iconBg}`}
                >
                  {form.emoji || '🍦'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pb-2">
              {ICON_GROUPS.map((group) => (
                <button
                  type="button"
                  key={group.id}
                  onClick={() => setActiveIconGroup(group.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all active:scale-95 touch-manipulation ${
                    activeIconGroup === group.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {group.label}
                </button>
              ))}
            </div>

            <div
              className={
                activeIconGroup === 'combos'
                  ? 'grid grid-cols-2 gap-2 mt-1'
                  : 'grid grid-cols-5 sm:grid-cols-7 gap-2 mt-1'
              }
            >
              {ICON_GROUPS.find((g) => g.id === activeIconGroup)?.items.map(
                (opt) => (
                  <button
                    type="button"
                    key={opt.emoji}
                    title={opt.label}
                    onClick={() => {
                      setHasManualIcon(true);
                      setForm({ ...form, emoji: opt.emoji });
                    }}
                    className={`min-w-0 h-12 px-2 rounded-xl border-2 flex items-center justify-center gap-1.5 transition-all active:scale-95 touch-manipulation ${
                      form.emoji === opt.emoji
                        ? 'border-slate-900 dark:border-white bg-slate-200 dark:bg-slate-700'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`shrink-0 leading-none ${
                        isMultiIcon(opt.emoji)
                          ? 'text-base sm:text-lg tracking-tighter'
                          : 'text-2xl'
                      }`}
                    >
                      {opt.emoji}
                    </span>
                    {activeIconGroup === 'combos' && (
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                        {opt.label}
                      </span>
                    )}
                  </button>
                ),
              )}
            </div>

            <div className="mt-3">
              <input
                type="text"
                maxLength={8}
                placeholder="Ou digite 1 ou 2 emojis do teclado (ex: 🍓🥛)"
                value={form.emoji}
                onChange={(e) => {
                  setHasManualIcon(true);
                  setForm({ ...form, emoji: e.target.value });
                }}
                className="w-full text-sm sm:text-base p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-slate-900 dark:focus:border-[#4BBBC2] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="min-w-0">
            <p className="block text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Cor do Cartão
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                Object.entries(FLAVOR_THEMES) as [
                  FlavorThemeKey,
                  (typeof FLAVOR_THEMES)[FlavorThemeKey],
                ][]
              ).map(([key, val]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => {
                    setHasManualTheme(true);
                    setForm({ ...form, theme: key });
                  }}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border-2 text-slate-900 dark:text-slate-100 transition-all active:scale-95 touch-manipulation ${val.bg} ${
                    form.theme === key
                      ? 'border-slate-950 dark:border-white ring-2 ring-slate-900/20 dark:ring-white/30'
                      : val.border
                  }`}
                >
                  {val.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="shrink-0 grid grid-cols-2 gap-3 px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] py-3.5 px-3 rounded-2xl font-bold text-base sm:text-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-95 transition-all touch-manipulation"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isUploadingImage}
            className="min-h-[52px] py-3.5 px-3 rounded-2xl font-extrabold text-base sm:text-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 active:scale-95 shadow-md transition-all touch-manipulation"
          >
            {editingProduct ? 'Salvar' : 'Adicionar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
