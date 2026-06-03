# SaaS Negócios

Gestão financeira inteligente para empreendedores — construída com HTML/CSS/JS puro + Firebase.

---

## Estrutura do projeto

```
saas-negocios/
├── index.html                    # Entry point
├── firebase.json                 # Deploy config (Firebase Hosting)
├── firestore.rules               # Regras de segurança do Firestore
│
├── config/
│   ├── firebase.js               # Inicialização Firebase (app, auth, db)
│   └── constants.js              # Categorias, papéis, tipos — fonte da verdade
│
├── src/
│   ├── design-tokens.css         # Variáveis CSS: cores, tipografia, espaçamento
│   ├── app.css                   # Componentes: layout, cards, tabelas, modais...
│   ├── main.js                   # Entry point JS: HTML, roteamento, event binding
│   │
│   ├── utils/
│   │   ├── format.js             # Formatação: moeda, datas, iniciais, CNPJ...
│   │   └── state.js              # Mini store reativa (subscriber pattern)
│   │
│   ├── components/
│   │   ├── ui.js                 # Toast, modais, loading, tema claro/escuro
│   │   └── sidebar.js            # Sidebar dinâmica com nav e user info
│   │
│   └── modules/
│       ├── auth.js               # Login, cadastro, logout, listener de auth
│       ├── empresa.js            # Criar empresa, convite, configurações
│       ├── listeners.js          # Listeners Firestore em tempo real
│       ├── dashboard.js          # Stats, gráficos, alertas
│       ├── lancamentos.js        # CRUD de transações financeiras
│       ├── relatorios.js         # Fluxo de caixa + DRE
│       └── entidades.js          # Clientes, Fornecedores, Retiradas, Metas, Sócios
│
└── public/
    ├── _headers                  # Headers Cloudflare Pages
    └── _redirects                # SPA fallback Cloudflare Pages
```

---

## Funcionalidades

| Módulo | Descrição |
|--------|-----------|
| **Auth** | Cadastro, login, logout via Firebase Auth |
| **Multi-empresa** | Cada usuário pertence a uma empresa; admin convida sócios via código de 6 dígitos |
| **Papéis** | `admin` (leitura + escrita + deletar), `socio` (leitura + escrita), `visualizador` (só leitura) |
| **Dashboard** | Stats do mês, gráfico 6 meses, categorias de despesa, alertas inteligentes |
| **Lançamentos** | Receitas e despesas por categoria PJ, status pago/pendente, recorrência |
| **Fluxo de Caixa** | Movimentações pagas com saldo acumulado |
| **DRE** | Demonstrativo do Resultado com margem líquida e pendentes |
| **Sócios** | Membros com papel, cargo e % de participação |
| **Retiradas** | Pró-labore, distribuição de lucro, comissão, adiantamento |
| **Clientes** | Cadastro com totais recebidos e pendentes |
| **Fornecedores** | Valor mensal, vencimento, total pago |
| **Metas & OKRs** | Barras de progresso por tipo (receita, resultado, clientes...) |
| **Tema** | Claro e escuro, persistido em localStorage |

---

## Deploy

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # aponte para a pasta raiz
firebase deploy
```

### Cloudflare Pages
1. Suba a pasta `saas-negocios/` para um repositório Git
2. No painel Cloudflare → Pages → Connect to Git
3. Build command: **(vazio)** — é HTML puro
4. Output directory: `/`
5. Deploy!

Os arquivos `public/_headers` e `public/_redirects` são lidos automaticamente pelo Cloudflare Pages.

---

## Segurança (Firestore Rules)

Cole o conteúdo de `firestore.rules` em **Firebase → Firestore → Regras**.

Funções principais:
- `isMember(empresaId)` — uid pertence à empresa
- `isWriter(empresaId)` — role `admin` ou `socio`
- `isAdmin(empresaId)` — role `admin`

---

## Design System

| Token | Valor |
|-------|-------|
| Font display | Syne |
| Font body | DM Sans |
| Font mono | DM Mono |
| Accent | `#4f8ef7` |
| Green | `#22c55e` |
| Red | `#ef4444` |
| Radius default | `10px` |

Temas claro e escuro via `[data-theme]` no `<html>`.

---

## Adicionando módulos

1. Crie `src/modules/meuModulo.js`
2. Exporte funções de render e CRUD
3. Importe em `src/main.js`
4. Adicione o item no array `NAV_ITEMS` em `src/components/sidebar.js`
5. Adicione a div `<div class="page" id="page-meuModulo">` no HTML em `main.js`
6. Adicione a coleção no `src/modules/listeners.js`
7. Adicione a regra em `firestore.rules`
