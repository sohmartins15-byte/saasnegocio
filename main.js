// ═══════════════════════════════════════════════════
// src/main.js — Entry point, templates HTML e eventos
// ═══════════════════════════════════════════════════

import { initAuth, doLogin, doRegister, doLogout } from "./modules/auth.js";
import { criarEmpresa, entrarComConvite, salvarConfigEmpresa } from "./modules/empresa.js";
import { renderDashboard }    from "./modules/dashboard.js";
import { renderLancamentos, salvarLancamento, updateLancCats } from "./modules/lancamentos.js";
import { renderFluxo, renderDRE } from "./modules/relatorios.js";
import {
  renderClientes,    salvarCliente,
  renderFornecedores, salvarFornecedor,
  renderRetiradas,   salvarRetirada,
  renderMetas,       salvarMeta,
  renderSocios,      renderInviteModal,
} from "./modules/entidades.js";
import { state, KEY }              from "./utils/state.js";
import { currentMonth, today }     from "./utils/format.js";
import { toast, openModal, closeModal, initTheme } from "./components/ui.js";
import { goPage, showScreen, registerPageHook }    from "./utils/router.js";
import { CATEGORIAS_FORNECEDOR, RAMOS, TIPOS_RETIRADA, TIPOS_META } from "../config/constants.js";

// Re-export for modules that still need them (sidebar, auth)
export { goPage, showScreen };

// ── Init ───────────────────────────────────────────
initTheme();
injectHTML();
initAuth();

// ─────────────────────────────────────────────────
// HTML INJECTION — toda a estrutura do app injetada
// ─────────────────────────────────────────────────
function injectHTML() {
  document.getElementById("root").innerHTML = `
    <!-- ══ AUTH ══ -->
    <div id="screen-auth">
      <div class="auth-container">
        <div class="auth-logo">
          <div class="logo-mark">💼</div>
          <div>
            <div class="logo-text-primary">SaaS Negócios</div>
            <div class="logo-text-secondary">Gestão financeira para empreendedores</div>
          </div>
        </div>

        <!-- Login -->
        <div id="form-login" class="auth-card">
          <div class="auth-title">Entrar na conta</div>
          <div class="auth-subtitle">Acesse o painel do seu negócio</div>
          <div id="login-error" class="alert alert-error" style="display:none"></div>
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input class="form-input" type="email" id="login-email" placeholder="seu@email.com">
          </div>
          <div class="form-group">
            <label class="form-label">Senha</label>
            <input class="form-input" type="password" id="login-pass" placeholder="••••••••">
          </div>
          <button class="btn btn-primary btn-full" id="btn-login">Entrar</button>
          <div class="auth-switch">Não tem conta? <a id="link-to-register">Criar agora</a></div>
        </div>

        <!-- Cadastro -->
        <div id="form-register" class="auth-card" style="display:none">
          <div class="auth-title">Criar conta</div>
          <div class="auth-subtitle">Seja bem-vindo ao SaaS Negócios</div>
          <div id="reg-error" class="alert alert-error" style="display:none"></div>
          <div class="form-group">
            <label class="form-label">Nome completo</label>
            <input class="form-input" type="text" id="reg-name" placeholder="Seu nome">
          </div>
          <div class="form-group">
            <label class="form-label">E-mail</label>
            <input class="form-input" type="email" id="reg-email" placeholder="seu@email.com">
          </div>
          <div class="form-group">
            <label class="form-label">Senha (mín. 6 caracteres)</label>
            <input class="form-input" type="password" id="reg-pass" placeholder="••••••••">
          </div>
          <button class="btn btn-primary btn-full" id="btn-register">Criar conta</button>
          <div class="auth-switch">Já tem conta? <a id="link-to-login">Entrar</a></div>
        </div>
      </div>
    </div>

    <!-- ══ SETUP EMPRESA ══ -->
    <div id="screen-setup" style="display:none">
      <div class="auth-container" style="max-width:460px">
        <div class="auth-logo">
          <div class="logo-mark">💼</div>
          <div>
            <div class="logo-text-primary">SaaS Negócios</div>
            <div class="logo-text-secondary">Configure sua empresa</div>
          </div>
        </div>
        <div class="auth-card">
          <div class="auth-title">Bem-vindo! 🎉</div>
          <div class="auth-subtitle">Crie sua empresa ou entre com um código de convite</div>
          <div class="form-group">
            <label class="form-label">Emoji da empresa</label>
            <input class="form-input" id="emp-emoji" placeholder="🏢" style="font-size:20px" maxlength="2" value="🏢">
          </div>
          <div class="form-group">
            <label class="form-label">Nome da empresa</label>
            <input class="form-input" id="emp-nome" placeholder="Minha Empresa Ltda">
          </div>
          <div class="form-group">
            <label class="form-label">CNPJ (opcional)</label>
            <input class="form-input" id="emp-cnpj" placeholder="00.000.000/0001-00">
          </div>
          <div class="form-group">
            <label class="form-label">Ramo de atividade</label>
            <select class="form-select" id="emp-ramo">
              ${RAMOS.map(r => `<option>${r}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Seu cargo</label>
            <input class="form-input" id="emp-cargo" placeholder="CEO, Fundador, Sócio-Diretor...">
          </div>
          <button class="btn btn-primary btn-full" id="btn-criar-empresa">Criar empresa</button>
          <div class="or-divider"><hr><span>ou entre com convite</span><hr></div>
          <div class="form-group">
            <label class="form-label">Código de convite</label>
            <div class="input-group">
              <input class="form-input" id="invite-input" placeholder="000000"
                maxlength="6" style="letter-spacing:6px;font-family:var(--font-mono);font-size:20px;text-align:center">
              <button class="btn btn-secondary" id="btn-entrar-convite">Entrar</button>
            </div>
          </div>
          <button class="btn btn-ghost btn-full" id="btn-logout-setup" style="margin-top:8px">
            <i class="ti ti-logout"></i> Sair da conta
          </button>
        </div>
      </div>
    </div>

    <!-- ══ APP ══ -->
    <div id="screen-app">
      <div class="app-shell">
        <!-- Sidebar -->
        <div class="sidebar" id="sidebar"></div>

        <!-- Main -->
        <div class="main-content" id="main-content">

          <!-- ─ DASHBOARD ─ -->
          <div class="page active" id="page-dashboard">
            <div class="topbar">
              <div class="topbar-left">
                <div>
                  <div class="topbar-title">Dashboard</div>
                  <div class="topbar-sub">Visão geral do negócio</div>
                </div>
              </div>
              <div class="topbar-actions">
                <input type="month" id="dash-mes" class="form-input" style="width:auto">
              </div>
            </div>
            <div class="page-content">
              <div class="stats-grid">
                <div class="stat-card">
                  <div class="stat-icon green"><i class="ti ti-trending-up"></i></div>
                  <div class="stat-label">Receitas</div>
                  <div class="stat-value green mono" id="d-receitas">R$ 0,00</div>
                  <div class="stat-delta" id="d-rec-delta">—</div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon red"><i class="ti ti-trending-down"></i></div>
                  <div class="stat-label">Despesas</div>
                  <div class="stat-value red mono" id="d-despesas">R$ 0,00</div>
                  <div class="stat-delta" id="d-des-delta">—</div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon blue"><i class="ti ti-scale"></i></div>
                  <div class="stat-label">Resultado</div>
                  <div class="stat-value mono" id="d-resultado">R$ 0,00</div>
                  <div class="stat-delta">Receita − Despesa</div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon purple"><i class="ti ti-chart-pie"></i></div>
                  <div class="stat-label">Margem líquida</div>
                  <div class="stat-value mono" id="d-margem">—</div>
                  <div class="stat-delta">Resultado ÷ Receita</div>
                </div>
              </div>

              <div class="grid-2 mb-5">
                <div class="card">
                  <div class="card-header">
                    <div class="card-title">Receitas vs Despesas — 6 meses</div>
                    <div style="display:flex;gap:8px;font-size:11px;color:var(--text-tertiary)">
                      <span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;background:var(--green);border-radius:2px;display:inline-block"></span>Receita</span>
                      <span style="display:flex;align-items:center;gap:4px"><span style="width:8px;height:8px;background:var(--red);border-radius:2px;display:inline-block"></span>Despesa</span>
                    </div>
                  </div>
                  <div class="bar-chart" id="dash-chart"></div>
                </div>
                <div class="card">
                  <div class="card-header">
                    <div class="card-title">Despesas por categoria</div>
                  </div>
                  <div id="dash-cat-list"></div>
                </div>
              </div>

              <div class="grid-2">
                <div class="card">
                  <div class="card-header">
                    <div class="card-title">Lançamentos recentes</div>
                    <div class="card-action" id="dash-ver-todos">Ver todos →</div>
                  </div>
                  <div id="dash-recent"></div>
                </div>
                <div class="card">
                  <div class="card-header"><div class="card-title">Alertas & análises</div></div>
                  <div id="dash-alertas"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ LANÇAMENTOS ─ -->
          <div class="page" id="page-lancamentos">
            <div class="topbar">
              <div class="topbar-left">
                <div class="topbar-title">Lançamentos</div>
              </div>
              <div class="topbar-actions">
                <input type="month" id="lanc-mes" class="form-input" style="width:auto">
                <button class="btn btn-primary" id="btn-novo-lanc"><i class="ti ti-plus"></i> Novo</button>
              </div>
            </div>
            <div class="page-content">
              <div class="filter-tabs">
                <button class="filter-tab active" data-filter="todos">Todos</button>
                <button class="filter-tab" data-filter="receita">Receitas</button>
                <button class="filter-tab" data-filter="despesa">Despesas</button>
                <button class="filter-tab" data-filter="pendente">Pendentes</button>
              </div>
              <div class="card">
                <div class="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Data</th><th>Descrição</th><th>Categoria</th>
                      <th>Tipo</th><th>Valor</th><th>Status</th><th></th>
                    </tr></thead>
                    <tbody id="lanc-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ FLUXO DE CAIXA ─ -->
          <div class="page" id="page-fluxo">
            <div class="topbar">
              <div class="topbar-left"><div class="topbar-title">Fluxo de Caixa</div></div>
              <div class="topbar-actions">
                <input type="month" id="fluxo-mes" class="form-input" style="width:auto">
              </div>
            </div>
            <div class="page-content">
              <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
                <div class="stat-card">
                  <div class="stat-icon green"><i class="ti ti-arrow-bar-up"></i></div>
                  <div class="stat-label">Entradas</div>
                  <div class="stat-value green mono" id="fl-entradas">R$ 0,00</div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon red"><i class="ti ti-arrow-bar-down"></i></div>
                  <div class="stat-label">Saídas</div>
                  <div class="stat-value red mono" id="fl-saidas">R$ 0,00</div>
                </div>
                <div class="stat-card">
                  <div class="stat-icon blue"><i class="ti ti-wallet"></i></div>
                  <div class="stat-label">Saldo do período</div>
                  <div class="stat-value mono" id="fl-saldo">R$ 0,00</div>
                </div>
              </div>
              <div class="card">
                <div class="card-header"><div class="card-title">Movimentações (somente pagas)</div></div>
                <div class="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Data</th><th>Descrição</th>
                      <th>Entrada</th><th>Saída</th><th>Saldo acumulado</th>
                    </tr></thead>
                    <tbody id="fluxo-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ DRE ─ -->
          <div class="page" id="page-dre">
            <div class="topbar">
              <div class="topbar-left">
                <div>
                  <div class="topbar-title">DRE</div>
                  <div class="topbar-sub">Demonstrativo do Resultado do Exercício</div>
                </div>
              </div>
              <div class="topbar-actions">
                <input type="month" id="dre-mes" class="form-input" style="width:auto">
              </div>
            </div>
            <div class="page-content">
              <div class="card" style="max-width:640px">
                <div id="dre-content"></div>
              </div>
            </div>
          </div>

          <!-- ─ SÓCIOS ─ -->
          <div class="page" id="page-socios">
            <div class="topbar">
              <div class="topbar-left"><div class="topbar-title">Sócios</div></div>
              <div class="topbar-actions">
                <button class="btn btn-primary" id="btn-invite-socio" style="display:none">
                  <i class="ti ti-user-plus"></i> Convidar sócio
                </button>
              </div>
            </div>
            <div class="page-content">
              <div class="grid-2">
                <div>
                  <div id="socios-list"></div>
                </div>
                <div class="card">
                  <div class="card-header"><div class="card-title">Código de convite</div></div>
                  <div id="invite-code-display"></div>
                  <div class="alert alert-info" style="margin-top:8px">
                    <i class="ti ti-info-circle"></i>
                    Compartilhe este código. O sócio cria uma conta e insere o código na tela de configuração.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ RETIRADAS ─ -->
          <div class="page" id="page-retiradas">
            <div class="topbar">
              <div class="topbar-left">
                <div>
                  <div class="topbar-title">Retiradas & Pró-labore</div>
                  <div class="topbar-sub">Distribuições e retiradas dos sócios</div>
                </div>
              </div>
              <div class="topbar-actions">
                <button class="btn btn-primary" id="btn-nova-retirada">
                  <i class="ti ti-plus"></i> Registrar
                </button>
              </div>
            </div>
            <div class="page-content">
              <div class="card">
                <div class="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Data</th><th>Sócio</th><th>Tipo</th><th>Valor</th><th>Status</th><th></th>
                    </tr></thead>
                    <tbody id="ret-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ CLIENTES ─ -->
          <div class="page" id="page-clientes">
            <div class="topbar">
              <div class="topbar-left"><div class="topbar-title">Clientes</div></div>
              <div class="topbar-actions">
                <button class="btn btn-primary" id="btn-novo-cliente">
                  <i class="ti ti-plus"></i> Novo cliente
                </button>
              </div>
            </div>
            <div class="page-content">
              <div class="card">
                <div class="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Nome</th><th>E-mail</th><th>Telefone</th>
                      <th>Total recebido</th><th>Pendente</th><th></th>
                    </tr></thead>
                    <tbody id="cli-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ FORNECEDORES ─ -->
          <div class="page" id="page-fornecedores">
            <div class="topbar">
              <div class="topbar-left"><div class="topbar-title">Fornecedores</div></div>
              <div class="topbar-actions">
                <button class="btn btn-primary" id="btn-novo-forn">
                  <i class="ti ti-plus"></i> Novo fornecedor
                </button>
              </div>
            </div>
            <div class="page-content">
              <div class="card">
                <div class="table-wrap">
                  <table>
                    <thead><tr>
                      <th>Nome</th><th>Categoria</th><th>Valor/mês</th>
                      <th>Vencimento</th><th>Total pago</th><th></th>
                    </tr></thead>
                    <tbody id="forn-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- ─ METAS ─ -->
          <div class="page" id="page-metas">
            <div class="topbar">
              <div class="topbar-left">
                <div>
                  <div class="topbar-title">Metas & OKRs</div>
                  <div class="topbar-sub">Acompanhe seus objetivos</div>
                </div>
              </div>
              <div class="topbar-actions">
                <button class="btn btn-primary" id="btn-nova-meta">
                  <i class="ti ti-plus"></i> Nova meta
                </button>
              </div>
            </div>
            <div class="page-content">
              <div class="grid-2" id="metas-grid"></div>
            </div>
          </div>

          <!-- ─ CONFIGURAÇÕES ─ -->
          <div class="page" id="page-configuracoes">
            <div class="topbar"><div class="topbar-left"><div class="topbar-title">Configurações</div></div></div>
            <div class="page-content">
              <div class="card mb-4" style="max-width:520px">
                <div class="card-header"><div class="card-title">Dados da empresa</div></div>
                <div class="form-group">
                  <label class="form-label">Emoji</label>
                  <input class="form-input" id="cfg-emoji" style="font-size:20px" maxlength="2">
                </div>
                <div class="form-group">
                  <label class="form-label">Nome</label>
                  <input class="form-input" id="cfg-nome">
                </div>
                <div class="form-group">
                  <label class="form-label">CNPJ</label>
                  <input class="form-input" id="cfg-cnpj">
                </div>
                <div class="form-group">
                  <label class="form-label">Ramo de atividade</label>
                  <input class="form-input" id="cfg-ramo">
                </div>
                <button class="btn btn-primary" id="btn-salvar-config">Salvar alterações</button>
              </div>
              <div class="card" style="max-width:520px">
                <div class="card-header">
                  <div class="card-title" style="color:var(--red)">Zona de perigo</div>
                </div>
                <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">
                  Sair da conta encerra sua sessão atual.
                </p>
                <button class="btn btn-danger" id="btn-logout-app">
                  <i class="ti ti-logout"></i> Sair da conta
                </button>
              </div>
            </div>
          </div>

        </div><!-- /main-content -->
      </div><!-- /app-shell -->
    </div><!-- /screen-app -->

    <!-- ══ MODAIS ══ -->

    <!-- Lançamento -->
    <div class="modal-overlay" id="modal-lancamento">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Novo lançamento</div>
          <button class="modal-close" data-close="modal-lancamento"><i class="ti ti-x"></i></button>
        </div>
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select class="form-select" id="lanc-tipo">
            <option value="receita">Receita</option>
            <option value="despesa">Despesa</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Descrição</label>
          <input class="form-input" id="lanc-desc" placeholder="Ex: Venda de serviço, Aluguel...">
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Valor (R$)</label>
            <input class="form-input" id="lanc-valor" type="number" step="0.01" placeholder="0,00">
          </div>
          <div class="form-group">
            <label class="form-label">Data</label>
            <input class="form-input" id="lanc-data" type="date">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Categoria</label>
          <select class="form-select" id="lanc-cat"></select>
        </div>
        <div class="form-group">
          <label class="form-label">Cliente (opcional)</label>
          <select class="form-select" id="lanc-cliente"><option value="">— Nenhum —</option></select>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Status</label>
            <select class="form-select" id="lanc-status">
              <option value="pago">Pago / Recebido</option>
              <option value="pendente">Pendente</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Recorrência</label>
            <select class="form-select" id="lanc-rec">
              <option value="nao">Não recorrente</option>
              <option value="mensal">Mensal</option>
              <option value="anual">Anual</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-close="modal-lancamento">Cancelar</button>
          <button class="btn btn-primary" id="btn-salvar-lanc"><i class="ti ti-check"></i> Salvar</button>
        </div>
      </div>
    </div>

    <!-- Cliente -->
    <div class="modal-overlay" id="modal-cliente">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Novo cliente</div>
          <button class="modal-close" data-close="modal-cliente"><i class="ti ti-x"></i></button>
        </div>
        <div class="form-group"><label class="form-label">Nome *</label><input class="form-input" id="cli-nome" placeholder="Nome ou razão social"></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">E-mail</label><input class="form-input" id="cli-email" type="email" placeholder="contato@empresa.com"></div>
          <div class="form-group"><label class="form-label">Telefone</label><input class="form-input" id="cli-tel" placeholder="(11) 9 0000-0000"></div>
        </div>
        <div class="form-group"><label class="form-label">CNPJ / CPF</label><input class="form-input" id="cli-doc" placeholder="Opcional"></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-close="modal-cliente">Cancelar</button>
          <button class="btn btn-primary" id="btn-salvar-cli"><i class="ti ti-check"></i> Salvar</button>
        </div>
      </div>
    </div>

    <!-- Fornecedor -->
    <div class="modal-overlay" id="modal-fornecedor">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Novo fornecedor</div>
          <button class="modal-close" data-close="modal-fornecedor"><i class="ti ti-x"></i></button>
        </div>
        <div class="form-group"><label class="form-label">Nome *</label><input class="form-input" id="forn-nome" placeholder="Nome do fornecedor"></div>
        <div class="form-group">
          <label class="form-label">Categoria</label>
          <select class="form-select" id="forn-cat">
            ${CATEGORIAS_FORNECEDOR.map(c => `<option>${c}</option>`).join("")}
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Valor mensal (R$)</label><input class="form-input" id="forn-valor" type="number" step="0.01" placeholder="0,00"></div>
          <div class="form-group"><label class="form-label">Dia vencimento</label><input class="form-input" id="forn-dia" type="number" min="1" max="31" placeholder="10"></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-close="modal-fornecedor">Cancelar</button>
          <button class="btn btn-primary" id="btn-salvar-forn"><i class="ti ti-check"></i> Salvar</button>
        </div>
      </div>
    </div>

    <!-- Retirada -->
    <div class="modal-overlay" id="modal-retirada">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Registrar retirada</div>
          <button class="modal-close" data-close="modal-retirada"><i class="ti ti-x"></i></button>
        </div>
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select class="form-select" id="ret-tipo">
            ${Object.entries(TIPOS_RETIRADA).map(([v,l]) => `<option value="${v}">${l}</option>`).join("")}
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Valor (R$)</label><input class="form-input" id="ret-valor" type="number" step="0.01" placeholder="0,00"></div>
          <div class="form-group"><label class="form-label">Data</label><input class="form-input" id="ret-data" type="date"></div>
        </div>
        <div class="form-group"><label class="form-label">Observação</label><input class="form-input" id="ret-obs" placeholder="Opcional"></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-close="modal-retirada">Cancelar</button>
          <button class="btn btn-primary" id="btn-salvar-ret"><i class="ti ti-check"></i> Salvar</button>
        </div>
      </div>
    </div>

    <!-- Meta -->
    <div class="modal-overlay" id="modal-meta">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">Nova meta</div>
          <button class="modal-close" data-close="modal-meta"><i class="ti ti-x"></i></button>
        </div>
        <div class="form-group"><label class="form-label">Título *</label><input class="form-input" id="meta-titulo" placeholder="Ex: Faturar R$ 50k no trimestre"></div>
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select class="form-select" id="meta-tipo">
            ${Object.entries(TIPOS_META).map(([v,d]) => `<option value="${v}">${d.label}</option>`).join("")}
          </select>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Valor alvo</label><input class="form-input" id="meta-alvo" type="number" step="0.01" placeholder="50000"></div>
          <div class="form-group"><label class="form-label">Prazo</label><input class="form-input" id="meta-prazo" type="date"></div>
        </div>
        <div class="form-group"><label class="form-label">Descrição / Key Results</label><textarea class="form-textarea" id="meta-desc" placeholder="Descreva os resultados-chave esperados..."></textarea></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-close="modal-meta">Cancelar</button>
          <button class="btn btn-primary" id="btn-salvar-meta"><i class="ti ti-check"></i> Criar meta</button>
        </div>
      </div>
    </div>

    <!-- ══ TOAST ══ -->
    <div id="toast"></div>
  `;

  // ── Bind all events ──────────────────────────────
  bindEvents();
}

// ─────────────────────────────────────────────────
// EVENT BINDING
// ─────────────────────────────────────────────────
function bindEvents() {
  // Auth form toggle
  document.getElementById("link-to-register")?.addEventListener("click", () => {
    document.getElementById("form-login").style.display    = "none";
    document.getElementById("form-register").style.display = "";
  });
  document.getElementById("link-to-login")?.addEventListener("click", () => {
    document.getElementById("form-register").style.display = "none";
    document.getElementById("form-login").style.display    = "";
  });

  // Auth actions
  document.getElementById("btn-login")?.addEventListener("click", () => {
    doLogin(
      document.getElementById("login-email").value.trim(),
      document.getElementById("login-pass").value,
      document.getElementById("btn-login")
    );
  });

  document.getElementById("btn-register")?.addEventListener("click", () => {
    doRegister(
      document.getElementById("reg-name").value.trim(),
      document.getElementById("reg-email").value.trim(),
      document.getElementById("reg-pass").value,
      document.getElementById("btn-register")
    );
  });

  // Empresa setup
  document.getElementById("btn-criar-empresa")?.addEventListener("click", () => {
    criarEmpresa({
      emoji: document.getElementById("emp-emoji").value,
      nome:  document.getElementById("emp-nome").value,
      cnpj:  document.getElementById("emp-cnpj").value,
      ramo:  document.getElementById("emp-ramo").value,
      cargo: document.getElementById("emp-cargo").value,
    }, document.getElementById("btn-criar-empresa"));
  });

  document.getElementById("btn-entrar-convite")?.addEventListener("click", () => {
    entrarComConvite(document.getElementById("invite-input").value.trim());
  });

  document.getElementById("btn-logout-setup")?.addEventListener("click", doLogout);
  document.getElementById("btn-logout-app")?.addEventListener("click", doLogout);

  // Nav
  document.getElementById("dash-ver-todos")?.addEventListener("click", () => goPage("lancamentos"));

  // Filters tabs
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.set(KEY.LANC_FILTER, tab.dataset.filter);
      renderLancamentos();
    });
  });

  // Month inputs
  document.getElementById("dash-mes")?.addEventListener("change",  renderDashboard);
  document.getElementById("lanc-mes")?.addEventListener("change",  renderLancamentos);
  document.getElementById("fluxo-mes")?.addEventListener("change", renderFluxo);
  document.getElementById("dre-mes")?.addEventListener("change",   renderDRE);

  // Lancamento tipo change
  document.getElementById("lanc-tipo")?.addEventListener("change", updateLancCats);

  // Open modals
  document.getElementById("btn-novo-lanc")?.addEventListener("click", () => {
    updateLancCats();
    openModal("modal-lancamento");
  });
  document.getElementById("btn-novo-cliente")?.addEventListener("click",  () => openModal("modal-cliente"));
  document.getElementById("btn-novo-forn")?.addEventListener("click",     () => openModal("modal-fornecedor"));
  document.getElementById("btn-nova-retirada")?.addEventListener("click", () => openModal("modal-retirada"));
  document.getElementById("btn-nova-meta")?.addEventListener("click",     () => openModal("modal-meta"));
  document.getElementById("btn-invite-socio")?.addEventListener("click",  () => openModal("modal-invite"));

  // Save actions
  document.getElementById("btn-salvar-lanc")?.addEventListener("click", salvarLancamento);
  document.getElementById("btn-salvar-cli")?.addEventListener("click",  salvarCliente);
  document.getElementById("btn-salvar-forn")?.addEventListener("click", salvarFornecedor);
  document.getElementById("btn-salvar-ret")?.addEventListener("click",  salvarRetirada);
  document.getElementById("btn-salvar-meta")?.addEventListener("click", salvarMeta);

  // Config
  document.getElementById("btn-salvar-config")?.addEventListener("click", () => {
    salvarConfigEmpresa({
      emoji: document.getElementById("cfg-emoji").value,
      nome:  document.getElementById("cfg-nome").value,
      cnpj:  document.getElementById("cfg-cnpj").value,
      ramo:  document.getElementById("cfg-ramo").value,
    });
  });

  // Close modals via [data-close]
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  // State subscriptions → auto re-render
  state.subscribe(KEY.LANCAMENTOS, () => {
    renderDashboard();
    renderLancamentos();
    renderFluxo();
    renderDRE();
  });

  state.subscribe(KEY.CLIENTES,    renderClientes);
  state.subscribe(KEY.FORNECEDORES, renderFornecedores);
  state.subscribe(KEY.RETIRADAS,   renderRetiradas);
  state.subscribe(KEY.METAS,       renderMetas);
  state.subscribe(KEY.EMPRESA,     renderSocios);
}

// ─────────────────────────────────────────────────
// PAGE HOOKS — re-render ao navegar
// ─────────────────────────────────────────────────
function registerHooks() {
  registerPageHook("dashboard",    renderDashboard);
  registerPageHook("lancamentos",  renderLancamentos);
  registerPageHook("fluxo",        renderFluxo);
  registerPageHook("dre",          renderDRE);
  registerPageHook("clientes",     renderClientes);
  registerPageHook("fornecedores", renderFornecedores);
  registerPageHook("retiradas",    renderRetiradas);
  registerPageHook("metas",        renderMetas);
  registerPageHook("socios",       renderSocios);
}

registerHooks();
