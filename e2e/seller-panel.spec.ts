import { expect, test } from '@playwright/test';

async function loginAsSeller(page: import('@playwright/test').Page) {
  await page.goto('/balcao');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'Dulka • Balcão' }),
  ).toBeVisible();
  await page.getByLabel('Senha', { exact: true }).fill('1234');
  await page.getByRole('button', { name: 'Entrar no Balcão' }).click();
  await expect(page.getByText(/Freezer da Dona Dulcineia/)).toBeVisible();
}

test.describe('Balcão da Dona Dulcineia (/balcao)', () => {
  test('bloqueia senha incorreta e libera com senha válida', async ({
    page,
  }) => {
    await page.goto('/balcao');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await page.getByLabel('Senha', { exact: true }).fill('senha-errada');
    await page.getByRole('button', { name: 'Entrar no Balcão' }).click();
    await expect(page.getByRole('alert')).toContainText('Senha incorreta');

    await page.getByLabel('Senha', { exact: true }).fill('1234');
    await page.getByRole('button', { name: 'Entrar no Balcão' }).click();
    await expect(page.getByText(/Freezer da Dona Dulcineia/)).toBeVisible();
  });

  test('dá baixa de estoque, desfaz ação e registra vendas no Dashboard Mensal', async ({
    page,
  }) => {
    await loginAsSeller(page);

    // Dá baixa de 1 unidade de Chup-Chup de Morango (24 -> 23) e testa Desfazer
    await page
      .getByRole('button', { name: 'Diminuir 1 de Chup-Chup de Morango' })
      .click();
    await expect(
      page.getByText('Baixa salva: -1 Chup-Chup de Morango'),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Desfazer' }).click();
    await expect(
      page.getByText('Baixa salva: -1 Chup-Chup de Morango'),
    ).toBeHidden();

    // Agora registra uma venda real de -1 e confere no Dashboard Mensal
    await page
      .getByRole('button', { name: 'Diminuir 1 de Chup-Chup de Morango' })
      .click();
    await page.getByRole('button', { name: 'Vendas do Mês' }).click();

    await expect(
      page.getByText('Ranking de Sabores Mais Vendidos'),
    ).toBeVisible();
    await expect(page.getByText('Chup-Chup de Morango').first()).toBeVisible();
  });

  test('cadastra novo sabor com sugestão automática e alterna loja aberta/fechada', async ({
    page,
  }) => {
    await loginAsSeller(page);

    // Cadastra novo sabor
    await page.getByRole('button', { name: 'Novo Sabor' }).click();
    await page.getByLabel('Nome do Sabor').fill('Floresta Negra');
    await page.getByLabel('Preço (R$)').fill('6,00');
    await page.getByLabel('Quantidade').fill('12');
    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();

    await expect(
      page.getByRole('heading', { name: 'Floresta Negra' }),
    ).toBeVisible();

    // Fecha a loja e verifica aviso no catálogo público
    await page
      .getByRole('button', { name: /Loja Aberta — Recebendo pedidos/ })
      .click();
    await expect(
      page.getByText('Loja Fechada — Pedidos pausados'),
    ).toBeVisible();

    await page.goto('/');
    await expect(
      page.getByText('Loja fechada no momento').first(),
    ).toBeVisible();
  });
});
