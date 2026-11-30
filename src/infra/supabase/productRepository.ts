import { INITIAL_PRODUCTS } from '../../constants/catalog';
import type { Product } from '../../domain/entities/catalog';
import { normalizeCategory } from '../../domain/rules/catalogRules';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

const STORAGE_KEY = 'gelados_estoque_v1';

export interface DbProductRow {
  id: string;
  name: string;
  category: Product['category'];
  price: number | string;
  stock: number;
  emoji: string;
  theme: Product['theme'];
  description?: string | null;
  featured?: boolean | null;
  image_url?: string | null;
  sort_order?: number;
}

export const mapRowToProduct = (row: DbProductRow): Product => ({
  id: row.id,
  name: row.name,
  category: normalizeCategory(row.category),
  price: Number(row.price),
  stock: row.stock,
  emoji: row.emoji,
  theme: row.theme,
  description: row.description ?? '',
  featured: Boolean(row.featured),
  imageUrl: row.image_url ?? '',
  sortOrder: row.sort_order ?? 0,
});

export const readLocalProducts = (): Product[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return (JSON.parse(saved) as Product[]).map((p) => ({
        ...p,
        category: normalizeCategory(p.category),
      }));
    }
    return isSupabaseConfigured ? [] : INITIAL_PRODUCTS;
  } catch {
    return isSupabaseConfigured ? [] : INITIAL_PRODUCTS;
  }
};

export const saveLocalProducts = (products: Product[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Erro ao salvar no localStorage:', err);
  }
};

export const productRepository = {
  async fetchAll(): Promise<Product[]> {
    if (!supabase) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return readLocalProducts();
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw error;
    const mapped = (data as DbProductRow[]).map(mapRowToProduct);
    saveLocalProducts(mapped);
    return mapped;
  },

  async adjustStock(id: string, delta: number): Promise<void> {
    if (!supabase || delta === 0) return;
    const { error } = await supabase.rpc('adjust_product_stock', {
      p_id: id,
      p_delta: delta,
    });
    if (error) throw error;
  },

  async setExactStock(id: string, stock: number): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('products')
      .update({ stock })
      .eq('id', id);
    if (error) throw error;
  },

  async upsert(product: Product): Promise<void> {
    if (!supabase) return;
    const baseRow = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      emoji: product.emoji,
      theme: product.theme,
      sort_order: product.sortOrder ?? 0,
    };

    const { error } = await supabase.from('products').upsert({
      ...baseRow,
      description: product.description ?? '',
      featured: Boolean(product.featured),
      image_url: product.imageUrl ?? '',
    });

    if (error?.message?.includes('column')) {
      const fallback = await supabase.from('products').upsert(baseRow);
      if (fallback.error) throw fallback.error;
      return;
    }

    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  },

  async restoreSnapshot(snapshot: Product[]): Promise<void> {
    if (!supabase) return;
    const rows = snapshot.map((p, idx) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      emoji: p.emoji,
      theme: p.theme,
      sort_order: p.sortOrder ?? idx + 1,
    }));
    const { error } = await supabase.from('products').upsert(rows);
    if (error) throw error;
  },
};
