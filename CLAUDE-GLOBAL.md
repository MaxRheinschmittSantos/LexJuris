# Contexto Global — Max Rheinschmitt Santos

## Quem é Max
- Desenvolvedor e dono de negócio de TI/infraestrutura
- Constrói e implanta múltiplos sistemas SaaS multi-tenant para clientes
- Trabalha colaborativamente com Claude: Claude escreve o código, Max executa no servidor via SSH
- GitHub: `MaxRheinschmittSantos`

---

## Infraestrutura

| Item | Valor |
|---|---|
| Servidor | 192.168.15.248 |
| Painel | EasyPanel (projeto `sistemas`) |
| Banco | PostgreSQL 17, container `dados_postgres` |
| User banco | `max` |
| Senha banco | `!@A0798zy56!?` (caracteres especiais — nunca passar via -e flag, sempre via .env na imagem) |
| Rede Docker | `easypanel-sistemas` + `easypanel-dados` |
| Tunnel | Cloudflare Tunnel para todos os subdomínios `*.publicash.com.br` |

### Porta assignments — Sistemas Antigos
| Sistema | Frontend | Backend |
|---|---|---|
| EduGestão | 80 | 3001 |
| TotalCRM | 3010 | 3002 |
| BarberFlow | 3011 | 3003 |
| GestaoeInventario | 3012 | 3004 |

### Porta assignments — Sistemas Novos (2026-06)
| Sistema | Frontend | Backend |
|---|---|---|
| StudioCore | 3013 | 3005 |
| NotaryFlow | 3014 | 3006 |
| LexJuris | 3015 | 3007 |
| GestaoDeFrota | 3016 | 3008 |

### Porta assignments — Sistemas Novíssimos (2026-06-24)
| Sistema | Frontend | Backend |
|---|---|---|
| ShiftMaster | 3029 | 3021 |
| LuckDraw | 3039 | 3031 |
| SociAI Selling | 3049 | 3041 |

---

## Stack Padrão (todos os sistemas)

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Express com ESModules
- **Banco:** PostgreSQL 17
- **Infra:** EasyPanel + Docker Swarm + Cloudflare Tunnel

---

## Sistemas em Produção

### Sistemas Antigos
| Sistema | Frontend | Backend | Repo |
|---|---|---|---|
| EduGestão | https://edugestao.publicash.com.br | https://api-edugestao.publicash.com.br | EduGest-o |
| TotalCRM | https://totalcrm.publicash.com.br | https://api-totalcrm.publicash.com.br | TotalCRM |
| BarberFlow | https://barberflow.publicash.com.br | https://api-barberflow.publicash.com.br | BarberFlow |
| GestaoeInventario | https://gestaoinventario.publicash.com.br | https://api-gestaoinventario.publicash.com.br | GestaoeInventario |

### Sistemas Novos
| Sistema | Frontend | Backend | Repo |
|---|---|---|---|
| StudioCore | https://studiocore.publicash.com.br | https://api-studiocore.publicash.com.br | StudioArq |
| NotaryFlow | https://notaryflow.publicash.com.br | https://api-notaryflow.publicash.com.br | NotaryFlow |
| LexJuris | https://lexjuris.publicash.com.br | https://api-lexjuris.publicash.com.br | LexJuris |
| GestaoDeFrota | https://gfrota.publicash.com.br | https://api-gfrota.publicash.com.br | GestaoDeFrota |

### Sistemas Novíssimos
| Sistema | Frontend | Backend | Repo |
|---|---|---|---|
| ShiftMaster | https://shiftmaster.publicash.com.br | https://api-shiftmaster.publicash.com.br | ShiftMaster |
| LuckDraw | https://luckdraw.publicash.com.br | https://api-luckdraw.publicash.com.br | LuckDraw |
| SociAI Selling | https://sociai.publicash.com.br | https://api-sociai.publicash.com.br | SociAI-Selling |

---

## Padrões de Desenvolvimento

### Deploy Frontend (sistemas com /app/dist)
```bash
cd /home/max/[projeto]-frontend
npm install && npm run build
FRONTEND=$(sudo docker ps --format '{{.Names}}' | grep [projeto]-frontend)
sudo docker exec $FRONTEND sh -c "rm -rf /app/dist/*"
sudo docker cp dist/. $FRONTEND:/app/dist/
```

### Deploy Frontend (sistemas com nginx — /usr/share/nginx/html)
```bash
cd /home/max/[projeto]-frontend
npm install && npm run build
FRONTEND=$(sudo docker ps --format '{{.Names}}' | grep [projeto])
sudo docker exec $FRONTEND sh -c "rm -rf /usr/share/nginx/html/*"
sudo docker cp dist/. $FRONTEND:/usr/share/nginx/html/
```

### Deploy Backend
```bash
cd /home/max/[projeto]-backend
docker build -t [projeto]-backend:vN .
sudo docker service update --image [projeto]-backend:vN sistemas_[projeto]-backend
```

### Regras críticas
- **Nunca** passar senha do banco via `-e` flag no docker (usa .env na imagem)
- **Nunca** fazer curl localhost no servidor — Docker Swarm não roteia. Sempre usar URL pública
- Limpar dist antes de copiar
- Senha do banco tem caracteres especiais — usar Python para escrever arquivos .env
- Backend precisa das redes `easypanel-sistemas` E `easypanel-dados`
- nginx.conf DEVE ter espaço em `location /` (não `location/`) — causa crash do nginx

---

## Restore de Dists Após Reboot

Script: `/home/max/restore_dists.sh` — registrado no `crontab @reboot` com `sleep 30`

Cobre todos os 11 sistemas. Log em `/home/max/restore_dists.log`.

---

## Aprendizados Críticos

| Problema | Causa | Solução |
|---|---|---|
| curl localhost trava | Docker Swarm networking | Sempre usar URL pública Cloudflare |
| Dist perdida após reboot | Container recriado da imagem original | Script `/home/max/restore_dists.sh` no crontab `@reboot` |
| Senha com ! no bash | Bash interpreta ! como history | Usar Python para escrever arquivos |
| Hash bcrypt truncado no psql | Shell interpreta `$` do hash como variável | Usar dollar-quoting: `$tag$HASH$tag$` no SQL |
| Container postgres não encontrado após reboot | Docker Swarm gera novo task ID a cada reboot | Usar service name `dados_postgres` no DB_HOST |
| ENOTFOUND no postgres | .env tinha hostname com task ID hardcoded | Corrigir .env para usar `dados_postgres` |
| nginx.conf quebrando | `location/` sem espaço | Deve ser `location /` com espaço |

## Comandos Úteis

```bash
# Listar todos os serviços
docker service ls

# Logs de um serviço
docker service logs sistemas_<nome>-backend 2>&1 | tail -30

# Nome atual do container postgres
docker ps --format '{{.Names}}' | grep postgres
```
