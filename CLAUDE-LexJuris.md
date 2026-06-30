# LexJuris — Contexto do Projeto

> Leia também: CLAUDE-GLOBAL.md para contexto de infraestrutura completo

## Identificação
- **Nome:** LexJuris SaaS
- **Repo:** `MaxRheinschmittSantos/LexJuris`
- **Frontend:** https://lexjuris.publicash.com.br (porta 3015)
- **Backend:** https://api-lexjuris.publicash.com.br (porta 3007)
- **Banco:** `lexjuris`

## Serviços EasyPanel
- `sistemas_lexjuris-frontend` — porta 3015 (nginx) — imagem v2
- `sistemas_lexjuris-backend` — porta 3007

## Fontes no servidor
- `/home/max/lexjuris-frontend/`
- `/home/max/lexjuris-backend/`

## Visual
- Sidebar: slate-900 escuro
- Primária: azul/índigo
- Dark/Light mode toggle
- Bell de alertas no header

## Módulos
Dashboard (KPIs), Agenda (CRUD de audiências/compromissos), Clientes (CRUD), Processos (CRUD de processos jurídicos), Financeiro (honorários e despesas), Equipe (usuários + troca/reset senha), Configurações (troca de senha), SuperAdmin

## Tabelas de Tenant
`_agenda`, `_clientes`, `_processos`, `_financeiro`, `_usuarios`, `_configuracoes`

## Tabelas Globais SaaS
`_saas_tenants`, `_saas_contratos`, `_saas_planos`, `_saas_financeiro`, `_admin_usuarios`

## Acesso SuperAdmin
- Email: `superadmin@lexjuris.com`
- Senha: `SuperAdmin@2024!`

## Correções aplicadas (v2)
- Equipe.tsx: modo edição mostra E-mail + Nova Senha (opcional, "deixe em branco para manter")
- 12 views: botões Editar (azul) + Excluir (vermelho) com texto visível

## Deploy Frontend
```bash
cd /home/max/lexjuris-frontend
npm install && npm run build
FRONTEND=$(sudo docker ps --format '{{.Names}}' | grep lexjuris-frontend)
sudo docker exec $FRONTEND sh -c "rm -rf /app/dist/*"
sudo docker cp dist/. $FRONTEND:/app/dist/
```

## Deploy Backend
```bash
cd /home/max/lexjuris-backend
docker build -t lexjuris-backend:vN .
sudo docker service update --image lexjuris-backend:vN sistemas_lexjuris-backend
```

## Atenção
- Frontend usa `/app/dist` (imagem customizada)
- Backend precisa das redes `easypanel-sistemas` E `easypanel-dados`
- JWT_SECRET: `lexjuris_jwt_2024`
- DB: `lexjuris` no container `dados_postgres`
