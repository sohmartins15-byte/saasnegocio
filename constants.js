// ═══════════════════════════════════════════════════
// config/constants.js — Constantes globais do app
// ═══════════════════════════════════════════════════

export const APP_NAME    = "SaaS Negócios";
export const APP_VERSION = "1.0.0";

// ── Categorias de transação ──
export const CATEGORIAS_RECEITA = [
  "Venda de produto",
  "Prestação de serviço",
  "Consultoria",
  "Assinatura / Recorrente",
  "Comissão recebida",
  "Licença de software",
  "Investimento / Aporte",
  "Outra receita",
];

export const CATEGORIAS_DESPESA = [
  "Folha de pagamento",
  "Aluguel / Espaço",
  "Marketing / Ads",
  "Tecnologia / Software",
  "Impostos / Taxas",
  "Logística / Frete",
  "Fornecedores",
  "Energia / Internet",
  "Jurídico / Contábil",
  "Material de escritório",
  "Viagens / Deslocamento",
  "Pró-labore",
  "Outra despesa",
];

export const CATEGORIAS_FORNECEDOR = [
  "Infraestrutura",
  "Marketing",
  "Tecnologia",
  "Pessoal",
  "Impostos",
  "Logística",
  "Serviços profissionais",
  "Outro",
];

// ── Papéis de usuário ──
export const ROLES = {
  ADMIN:        "admin",
  SOCIO:        "socio",
  VISUALIZADOR: "visualizador",
};

export const ROLE_LABELS = {
  admin:        "Administrador",
  socio:        "Sócio",
  visualizador: "Visualizador",
};

// ── Tipos de retirada ──
export const TIPOS_RETIRADA = {
  prolabore:    "Pró-labore",
  lucro:        "Dist. de lucro",
  comissao:     "Comissão",
  adiantamento: "Adiantamento",
};

// ── Tipos de meta ──
export const TIPOS_META = {
  receita:   { label: "Meta de receita",   icon: "ti-trending-up",      color: "var(--green)"  },
  despesa:   { label: "Limite de despesa", icon: "ti-trending-down",    color: "var(--red)"    },
  resultado: { label: "Meta de resultado", icon: "ti-scale",            color: "var(--accent)" },
  clientes:  { label: "Novos clientes",    icon: "ti-users",            color: "var(--purple)" },
  okr:       { label: "OKR livre",         icon: "ti-target",           color: "var(--yellow)" },
};

// ── Status de transação ──
export const STATUS = {
  PAGO:     "pago",
  PENDENTE: "pendente",
};

// ── Ramos de atividade ──
export const RAMOS = [
  "Tecnologia / Software",
  "Comércio",
  "Serviços",
  "Indústria",
  "Alimentação",
  "Saúde",
  "Educação",
  "Consultoria",
  "Imobiliário",
  "Financeiro",
  "Outro",
];
