# Changelog — SaaS Negócios

Todas as mudanças notáveis deste projeto são documentadas aqui.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/).

---

## [1.0.0] — 2025

### Adicionado
- Autenticação completa via Firebase Auth (cadastro, login, logout)
- Sistema multi-empresa com código de convite de 6 dígitos
- Papéis de usuário: `admin`, `socio`, `visualizador`
- Dashboard com stats do mês, gráfico 6 meses, categorias de despesa e alertas
- Módulo de Lançamentos com categorias PJ, status pago/pendente e recorrência
- Fluxo de Caixa com saldo acumulado em tempo real
- DRE (Demonstrativo do Resultado) com margem líquida
- Gestão de Sócios com papéis e % de participação
- Retiradas e Pró-labore com tipos (pró-labore, lucro, comissão, adiantamento)
- Cadastro de Clientes com totais recebidos e pendentes
- Cadastro de Fornecedores com valor mensal e dia de vencimento
- Metas & OKRs com barras de progresso
- Tema claro e escuro (persistido em localStorage)
- PWA com Service Worker para suporte offline
- Regras de segurança Firestore por papel de usuário
- Deploy pronto para Firebase Hosting e Cloudflare Pages
- Design System próprio com tokens CSS (Syne + DM Sans + DM Mono)
- Arquitetura modular: config/, src/utils/, src/components/, src/modules/

---

## [Próximas versões — Roadmap]

### Planejado
- [ ] Exportação de DRE e Fluxo para PDF
- [ ] Importação de extratos bancários (OFX/CSV)
- [ ] Notificações de vencimento de fornecedores
- [ ] Dashboard comparativo (mês vs mês anterior)
- [ ] Múltiplos centros de custo
- [ ] Integração com NF-e / NFS-e
- [ ] App mobile (Capacitor)
- [ ] Relatório de distribuição de lucros entre sócios
- [ ] 2FA / MFA para admin
