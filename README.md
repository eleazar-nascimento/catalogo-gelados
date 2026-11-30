# 🍦 Dulka Chup-Chup — Catálogo Digital e Controle de Estoque em Tempo Real

Aplicação web progressiva (**PWA**) construída para um negócio real de bairro (**Dulka Chup-Chup — Dona Dulcineia**), resolvendo dois problemas práticos do dia a dia:

1. **Para a vendedora (`/balcao`):** substituir o controle manual em papel/memória por uma interface ultra acessível (pensada para uso diário por idosos em celular), com botões grandes, salvamento automático, desfazer em 1 toque, dashboard mensal de vendas e divulgação pronta para WhatsApp.
2. **Para os clientes (`/`):** consultar em **tempo real** quais sabores estão disponíveis no freezer (sem precisar ficar perguntando um por um) e montar o pedido completo direto para o WhatsApp.

---

## ✨ Principais Funcionalidades

### 🛒 Catálogo Público (`/`)

- **Estoque ao vivo via WebSockets (Supabase Realtime):** quando uma baixa é feita no balcão, o estoque atualiza instantaneamente na tela do cliente sem recarregar a página.
- **Busca rápida + filtros:** busca sem acento por sabor/descrição, filtro por categoria (`Chup-Chup`, `Picolé`, `Sorvete`) e filtro _Só disponíveis_.
- **Destaques e fotos reais:** sabores marcados como **Destaque ⭐** aparecem primeiro; fotos opcionais são exibidas em destaque com fallback automático para ícones/combinações de emojis.
- **Carrinho inteligente + Checkout para WhatsApp:** limita automaticamente as quantidades ao estoque real, coleta nome, entrega/retirada, endereço, forma de pagamento (Pix, Dinheiro com troco ou Cartão) e oferece cópia rápida da **Chave Pix**.
- **Status da Loja e Promoções:** exibe banner automático quando a loja está fechada ou quando há promoção do dia.

### ❄️ Área do Balcão (`/balcao`)

- **Autenticação real com Supabase Auth + RLS:** leitura pública para clientes (`anon`) e escrita/dashboard/upload restritos a usuários autenticados (`authenticated`).
- **UX pensada para acessibilidade:** botões táteis largos (`>= 56px`), `touch-action: manipulation`, feedback háptico (`navigator.vibrate`), pulso visual ao alterar estoque e aviso **Desfazer** (que reverte tanto o estoque quanto o registro de venda).
- **Operação rápida:** botões `-1`, `+1`, `-5`, `-10`, `Repor +10`, edição de quantidade exata, filtro **Precisa Produzir** (zerados ou `<= 5` unidades) e botão **Loja Aberta / Fechada** em 1 toque.
- **Upload de fotos com compressão no navegador:** redimensiona para até `640px` e converte para WebP/JPEG (~40–60 KB) antes de enviar ao **Supabase Storage**, removendo automaticamente fotos antigas ao trocar/excluir.
- **Divulgação em 1 toque:** lista formatada para WhatsApp, **gerador de imagem PNG (`1080×1920`)** para Status do WhatsApp/Instagram (via HTML5 Canvas) e **QR Code imprimível** para freezer/portão.
- **Dashboard de Vendas Mensal:** total vendido no mês e no dia, faturamento estimado, sabor campeão 🏆, ranking visual por sabor, distribuição por categoria e histórico das últimas baixas.
- **Tema Claro / Escuro (Light/Dark Mode)** + **Skeletons de carregamento** + **PWA** instalável na tela inicial.

---

## 🏗️ Arquitetura e Decisões Técnicas

O projeto segue uma arquitetura em camadas inspirada em **Clean Architecture** adaptada ao ecossistema React moderno, separando claramente regras de negócio, acesso a dados, estado de servidor, estado de interface e camada visual:

```text
src/
├── domain/                  # Camada pura (sem React nem Supabase)
│   ├── entities/            # Interfaces e modelos de domínio (Product, SaleRecord, StoreSettings...)
│   └── rules/               # Regras puras (filtros, ordenação, clamping, WhatsApp, métricas, ícones)
├── use-cases/               # Orquestração de casos de uso (products, sales, settings)
├── infra/                   # Adaptadores externos (repositórios Supabase + fallback localStorage)
├── store/                   # Client/UI State com Zustand (carrinho, checkout, filtros, modais)
├── hooks/                   # Server State com TanStack React Query + Realtime + Auth + Tema
├── views/                   # Camada visual (HTML/JSX + Tailwind) separada por fluxo
│   ├── client/              # Catálogo público, cards e modal de checkout
│   ├── seller/              # Balcão, cards de estoque e formulário de cadastro/edição
│   └── shared/              # Modal de preview do WhatsApp e barra de teste de rotas
├── components/              # Primitivos reutilizáveis estilo shadcn/ui (Modal, Skeleton, ThemeToggle)
└── utils/                   # Gerador de arte PNG via Canvas para Status
```

### Por que essas escolhas?

- **TanStack React Query (Server State) vs Zustand (Client State):**
  - **React Query** gerencia dados remotos (`products`, `sales`, `store_settings`) com cache, estados de carregamento (`isLoading`) e atualização otimista alimentada diretamente pelos eventos **Realtime** do Supabase.
  - **Zustand** gerencia o estado local da interface (carrinho, checkout, filtros e modal de WhatsApp) sem _prop drilling_ e com mínimo boilerplate.
- **Consistência em cliques rápidos:** atualizações de estoque aplicam **UI otimista** imediata, acumulam deltas com **debounce de 450ms** e executam uma **RPC atômica** (`GREATEST(0, stock + delta)`) no PostgreSQL, evitando perda de cliques ou sobrescrita concorrente.
- **Custo zero em produção:** toda a stack roda com folga nos planos gratuitos da **Vercel** + **Supabase** (Postgres + Realtime + Auth + Storage com compressão client-side).

---

## 🛠️ Stack Utilizada

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Estado & Dados:** TanStack React Query, Zustand
- **Backend / BaaS:** Supabase (PostgreSQL, Realtime, Auth, Storage, RLS)
- **Qualidade & Testes:** Biome (lint + formatação), Vitest (unitários), Playwright (E2E), TypeScript (`tsc -b`), GitHub Actions CI
- **Deploy:** Vercel (SPA rewrites via `vercel.json`)

---

## 🚀 Como Rodar Localmente

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Configurar variáveis de ambiente para conectar ao Supabase
cp .env.example .env.local

# 3. Rodar em desenvolvimento (funciona também offline via localStorage)
npm run dev
```

### Scripts disponíveis

```bash
npm run dev          # Servidor de desenvolvimento Vite
npm run test         # Executa os testes unitários com Vitest
npm run test:watch   # Executa Vitest em modo watch
npm run test:e2e     # Executa os testes End-to-End com Playwright (Chromium)
npm run test:e2e:ui  # Abre a interface interativa do Playwright
npm run lint         # Executa o linter com Biome
npm run format       # Formata o projeto com Biome
npm run format:check # Verifica formatação (usado no CI)
npm run check        # Roda lint + formatação juntos com Biome
npm run build        # Checagem de tipos (tsc -b) + build de produção
```

### Configuração do Supabase

1. Execute o script [supabase/schema.sql](supabase/schema.sql) no **SQL Editor** do seu projeto Supabase.
2. Crie o usuário do balcão em **Authentication → Users → Add user** (com _Auto Confirm User_ marcado).
3. Preencha `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_PHONE` e `VITE_STORE_NAME` no `.env.local` (ou nas Environment Variables da Vercel).

---

## 🗺️ Roadmap

- [x] Arquitetura em camadas (`domain`, `use-cases`, `infra`, `store`, `hooks`, `views`)
- [x] TanStack React Query + Zustand + Supabase Auth com RLS
- [x] Testes unitários de regras de domínio e store com **Vitest**
- [x] Testes End-to-End (E2E) com **Playwright** integrados à pipeline de CI (GitHub Actions)
