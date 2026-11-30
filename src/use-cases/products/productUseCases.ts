import type { Product, ProductFormState } from '../../domain/entities/catalog';
import { parseBRLInput } from '../../domain/rules/catalogRules';
import { productRepository } from '../../infra/supabase/productRepository';
import { deleteProductImage } from '../../lib/imageUpload';

export const productUseCases = {
  listProducts: () => productRepository.fetchAll(),

  adjustStock: (id: string, delta: number) =>
    productRepository.adjustStock(id, delta),

  setExactStock: (id: string, stock: number) =>
    productRepository.setExactStock(id, stock),

  buildProductFromForm(
    form: ProductFormState,
    editingProduct: Product | null,
  ): Product {
    const parsedPrice = parseBRLInput(form.price);
    const parsedStock = Math.max(0, Number.parseInt(form.stock, 10) || 0);
    const finalEmoji = form.emoji.trim() || '🍦';
    const finalDescription = form.description.trim();

    if (editingProduct) {
      return {
        ...editingProduct,
        name: form.name.trim(),
        category: form.category,
        price: parsedPrice,
        stock: parsedStock,
        emoji: finalEmoji,
        theme: form.theme,
        description: finalDescription,
        featured: form.featured,
        imageUrl: form.imageUrl,
      };
    }

    return {
      id: String(Date.now()),
      name: form.name.trim(),
      category: form.category,
      price: parsedPrice,
      stock: parsedStock,
      emoji: finalEmoji,
      theme: form.theme,
      description: finalDescription,
      featured: form.featured,
      imageUrl: form.imageUrl,
      sortOrder: 0,
    };
  },

  async saveProduct(
    product: Product,
    previousImageUrl?: string,
  ): Promise<void> {
    if (previousImageUrl && previousImageUrl !== product.imageUrl) {
      void deleteProductImage(previousImageUrl);
    }
    await productRepository.upsert(product);
  },

  async deleteProduct(product: Product): Promise<void> {
    await productRepository.remove(product.id);
    if (product.imageUrl) {
      void deleteProductImage(product.imageUrl);
    }
  },

  restoreSnapshot: (snapshot: Product[]) =>
    productRepository.restoreSnapshot(snapshot),
};
