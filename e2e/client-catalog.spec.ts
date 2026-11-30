import { expect, test } from '@playwright/test';

test.describe('Catálogo Público (/)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('exibe marca Dulka, filtra por busca e oculta esgotados', async ({
    page,
  }) => {
    await expect(
      page.getByRole('heading', { name: 'Dulka Chup-Chup' }),
    ).toBeVisible();
    await expect(page.getByText('Chup-Chup de Morango')).toBeVisible();

    // Busca sem acento
    await page
      .getByPlaceholder('Buscar sabor (ex: ninho, morango, coco...)')
      .fill('limao');
    await expect(page.getByText('Picolé de Limão')).toBeVisible();
    await expect(page.getByText('Chup-Chup de Morango')).toBeHidden();

    // Limpa busca e filtra só disponíveis (Picolé de Chocolate ao Leite tem estoque 0)
    await page.getByLabel('Limpar busca').click();
    await expect(page.getByText('Picolé de Chocolate ao Leite')).toBeVisible();

    await page.getByRole('button', { name: 'Só disponíveis' }).click();
    await expect(page.getByText('Picolé de Chocolate ao Leite')).toBeHidden();
  });

  test('monta pedido no carrinho com entrega e gera mensagem para WhatsApp', async ({
    page,
  }) => {
    await expect(page.getByText('Chup-Chup de Morango')).toBeVisible();

    // Adiciona 2 unidades do primeiro sabor disponível
    const firstOrderBtn = page.getByRole('button', { name: 'Pedir' }).first();
    await firstOrderBtn.click();
    await page
      .getByRole('button', { name: /Adicionar 1 .* ao pedido/ })
      .click();

    // Abre modal do carrinho
    await page.getByRole('button', { name: /Ver meu pedido/ }).click();
    await expect(page.getByText('Seu Pedido (2 itens)')).toBeVisible();

    // Preenche dados do checkout
    await page.getByLabel('Seu nome').fill('Fernanda');
    await page.getByRole('button', { name: 'Entrega' }).click();
    await page
      .getByPlaceholder('Endereço e ponto de referência')
      .fill('Rua das Palmeiras, 120');
    await page.getByRole('button', { name: 'Dinheiro' }).click();
    await page
      .getByPlaceholder('Precisa de troco para quanto? (opcional)')
      .fill('R$ 50');

    // Gera preview do WhatsApp
    await page
      .getByRole('button', { name: 'Enviar Pedido no WhatsApp' })
      .click();

    await expect(
      page.getByText('Seu Pedido Pronto para o WhatsApp'),
    ).toBeVisible();
    await expect(page.getByText(/Fernanda/)).toBeVisible();
    await expect(page.getByText(/Rua das Palmeiras, 120/)).toBeVisible();
    await expect(page.getByText(/troco para R\$ 50/)).toBeVisible();
  });

  test('alterna entre modo claro e escuro', async ({ page }) => {
    const html = page.locator('html');
    const toggleBtn = page.getByRole('button', {
      name: /Mudar para modo (escuro|claro)/,
    });

    const initialDark = await html.evaluate((el) =>
      el.classList.contains('dark'),
    );
    await toggleBtn.click();
    const afterToggle = await html.evaluate((el) =>
      el.classList.contains('dark'),
    );

    expect(afterToggle).toBe(!initialDark);
  });
});
