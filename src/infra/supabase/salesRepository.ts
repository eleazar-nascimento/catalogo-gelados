import type { SaleRecord } from '../../domain/entities/catalog';
import { normalizeCategory } from '../../domain/rules/catalogRules';
import { supabase } from '../../lib/supabase';

const SALES_STORAGE_KEY = 'dulka_vendas_v1';

interface DbSaleRow {
  id: string;
  product_id: string;
  product_name: string;
  category: SaleRecord['category'];
  emoji: string;
  quantity: number;
  unit_price: number | string;
  sold_at: string;
}

const mapRowToSale = (row: DbSaleRow): SaleRecord => ({
  id: row.id,
  productId: row.product_id,
  productName: row.product_name,
  category: normalizeCategory(row.category),
  emoji: row.emoji,
  quantity: row.quantity,
  unitPrice: Number(row.unit_price),
  soldAt: row.sold_at,
});

export const readLocalSales = (): SaleRecord[] => {
  try {
    const saved = localStorage.getItem(SALES_STORAGE_KEY);
    return saved
      ? (JSON.parse(saved) as SaleRecord[]).map((s) => ({
          ...s,
          category: normalizeCategory(s.category),
        }))
      : [];
  } catch {
    return [];
  }
};

export const saveLocalSales = (sales: SaleRecord[]): void => {
  try {
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
  } catch (err) {
    console.error('Erro ao salvar vendas no localStorage:', err);
  }
};

export const salesRepository = {
  async fetchRecent(months = 6): Promise<SaleRecord[]> {
    if (!supabase) return readLocalSales();

    const since = new Date();
    since.setMonth(since.getMonth() - months);

    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .gte('sold_at', since.toISOString())
      .order('sold_at', { ascending: false })
      .limit(1000);

    if (error) throw error;
    const mapped = (data as DbSaleRow[]).map(mapRowToSale);
    saveLocalSales(mapped);
    return mapped;
  },

  async insert(sale: SaleRecord): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('sales').insert({
      id: sale.id,
      product_id: sale.productId,
      product_name: sale.productName,
      category: sale.category,
      emoji: sale.emoji,
      quantity: sale.quantity,
      unit_price: sale.unitPrice,
      sold_at: sale.soldAt,
    });
    if (error) throw error;
  },

  async remove(saleId: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('sales').delete().eq('id', saleId);
    if (error) throw error;
  },
};
