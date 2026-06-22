import express from 'express';
import cors from 'cors';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const JWT_SECRET = process.env.JWT_SECRET || 'lexjuris_secret_2024';

const TENANT_TABLES = ['_processos', '_clientes', '_agenda', '_financeiro', '_documentos', '_usuarios', '_configuracoes'];
const GLOBAL_TABLES = ['_saas_tenants', '_saas_contratos', '_saas_planos', '_saas_financeiro', '_saas_informativos', '_admin_usuarios'];

async function ensureTableExists(table, tenantId = null) {
  const t = tenantId ? `t${tenantId}${table}` : `g${table}`;
  const c = await pool.connect();
  try {
    if (table === '_processos') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        numero VARCHAR(100),
        titulo VARCHAR(255) NOT NULL,
        cliente_id INTEGER,
        cliente_nome VARCHAR(255),
        tipo VARCHAR(100),
        vara VARCHAR(255),
        comarca VARCHAR(255),
        fase VARCHAR(100) DEFAULT 'INICIAL',
        status VARCHAR(50) DEFAULT 'ATIVO',
        responsavel VARCHAR(255),
        valor_causa DECIMAL(12,2) DEFAULT 0,
        data_distribuicao DATE,
        proxima_audiencia DATE,
        descricao TEXT,
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_clientes') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        tipo VARCHAR(20) DEFAULT 'PF',
        cpf_cnpj VARCHAR(30),
        email VARCHAR(255),
        telefone VARCHAR(50),
        endereco TEXT,
        cidade VARCHAR(100),
        uf VARCHAR(5),
        observacoes TEXT,
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_agenda') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        titulo VARCHAR(255) NOT NULL,
        tipo VARCHAR(100),
        processo_id INTEGER,
        processo_numero VARCHAR(100),
        cliente_nome VARCHAR(255),
        data DATE NOT NULL,
        hora TIME,
        local TEXT,
        status VARCHAR(50) DEFAULT 'AGENDADO',
        observacoes TEXT,
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_financeiro') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        descricao TEXT NOT NULL,
        tipo VARCHAR(20) NOT NULL,
        categoria VARCHAR(100),
        valor DECIMAL(12,2) NOT NULL,
        data DATE DEFAULT CURRENT_DATE,
        status VARCHAR(50) DEFAULT 'PENDENTE',
        cliente_nome VARCHAR(255),
        processo_numero VARCHAR(100),
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_documentos') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        tipo VARCHAR(100),
        processo_id INTEGER,
        processo_numero VARCHAR(100),
        cliente_nome VARCHAR(255),
        url TEXT,
        observacoes TEXT,
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_usuarios') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        senha VARCHAR(255) NOT NULL,
        perfil VARCHAR(50) DEFAULT 'usuario',
        oab VARCHAR(50),
        cargo VARCHAR(100),
        ativo BOOLEAN DEFAULT true,
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_configuracoes') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        chave VARCHAR(100) UNIQUE NOT NULL,
        valor TEXT,
        atualizado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_saas_tenants') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        email_admin VARCHAR(255) NOT NULL,
        plano VARCHAR(50) DEFAULT 'basic',
        status VARCHAR(50) DEFAULT 'ativo',
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_saas_contratos') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY, tenant_id INTEGER, plano VARCHAR(50),
        valor DECIMAL(10,2), inicio DATE, fim DATE, status VARCHAR(50) DEFAULT 'ativo',
        criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_saas_planos') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY, nome VARCHAR(100), preco DECIMAL(10,2),
        limite_usuarios INTEGER DEFAULT 5, recursos JSONB, ativo BOOLEAN DEFAULT true
      )`);
    } else if (table === '_saas_financeiro') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY, tenant_id INTEGER, descricao TEXT,
        valor DECIMAL(10,2), tipo VARCHAR(20), data DATE DEFAULT CURRENT_DATE, criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_saas_informativos') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY, titulo VARCHAR(255), conteudo TEXT, ativo BOOLEAN DEFAULT true, criado_em TIMESTAMP DEFAULT NOW()
      )`);
    } else if (table === '_admin_usuarios') {
      await c.query(`CREATE TABLE IF NOT EXISTS ${t} (
        id SERIAL PRIMARY KEY, nome VARCHAR(255) NOT NULL, email VARCHAR(255) UNIQUE NOT NULL,
        senha VARCHAR(255) NOT NULL, perfil VARCHAR(50) DEFAULT 'superadmin', criado_em TIMESTAMP DEFAULT NOW()
      )`);
    }
  } finally { c.release(); }
  return t;
}

async function initGlobalTables() {
  for (const t of GLOBAL_TABLES) await ensureTableExists(t);
  const adminTable = await ensureTableExists('_admin_usuarios');
  const existing = await pool.query(`SELECT id FROM ${adminTable} WHERE email = $1`, ['bymax@hotmail.com']);
  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await pool.query(`INSERT INTO ${adminTable} (nome, email, senha, perfil) VALUES ($1,$2,$3,$4)`, ['SuperAdmin', 'bymax@hotmail.com', hash, 'superadmin']);
  }
  console.log('Tabelas globais OK');
}

const auth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Token inválido' }); }
};

app.post('/api/auth/login', async (req, res) => {
  const { email, senha } = req.body;
  try {
    const adminTable = await ensureTableExists('_admin_usuarios');
    const adminResult = await pool.query(`SELECT * FROM ${adminTable} WHERE email = $1`, [email]);
    if (adminResult.rows.length > 0) {
      const admin = adminResult.rows[0];
      if (!await bcrypt.compare(senha, admin.senha)) return res.status(401).json({ error: 'Credenciais inválidas' });
      const token = jwt.sign({ id: admin.id, tenant_id: null, perfil: 'superadmin' }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ success: true, token, usuario: { ...admin, senha: undefined, perfil: 'superadmin', tenant_id: null, escritorio_nome: null, slug: null, contrato_status: null } });
    }
    const tenantsTable = await ensureTableExists('_saas_tenants');
    const tenants = await pool.query(`SELECT * FROM ${tenantsTable} WHERE status = 'ativo'`);
    for (const tenant of tenants.rows) {
      const usuTable = await ensureTableExists('_usuarios', tenant.id);
      const uResult = await pool.query(`SELECT * FROM ${usuTable} WHERE email = $1 AND ativo = true`, [email]);
      if (uResult.rows.length > 0) {
        const u = uResult.rows[0];
        if (!await bcrypt.compare(senha, u.senha)) continue;
        const token = jwt.sign({ id: u.id, tenant_id: tenant.id, perfil: u.perfil }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ success: true, token, usuario: { ...u, senha: undefined, tenant_id: tenant.id, escritorio_nome: tenant.nome, slug: tenant.slug, contrato_status: 'ativo' } });
      }
    }
    res.status(401).json({ error: 'Credenciais inválidas' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/dashboard', auth, async (req, res) => {
  const { tenant_id } = req.user;
  if (!tenant_id) return res.json({ stats: {}, recentes: [] });
  try {
    const procTable = await ensureTableExists('_processos', tenant_id);
    const cliTable = await ensureTableExists('_clientes', tenant_id);
    const agendaTable = await ensureTableExists('_agenda', tenant_id);
    const finTable = await ensureTableExists('_financeiro', tenant_id);
    const [totalProc, ativos, totalCli, agendaHoje, receita] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM ${procTable}`),
      pool.query(`SELECT COUNT(*) FROM ${procTable} WHERE status = 'ATIVO'`),
      pool.query(`SELECT COUNT(*) FROM ${cliTable}`),
      pool.query(`SELECT COUNT(*) FROM ${agendaTable} WHERE data = CURRENT_DATE`),
      pool.query(`SELECT COALESCE(SUM(valor),0) as total FROM ${finTable} WHERE tipo = 'RECEITA' AND status = 'RECEBIDO'`),
    ]);
    const recentes = await pool.query(`SELECT * FROM ${procTable} ORDER BY criado_em DESC LIMIT 5`);
    res.json({
      stats: {
        total_processos: parseInt(totalProc.rows[0].count),
        processos_ativos: parseInt(ativos.rows[0].count),
        total_clientes: parseInt(totalCli.rows[0].count),
        agenda_hoje: parseInt(agendaHoje.rows[0].count),
        receita_total: parseFloat(receita.rows[0].total),
      },
      recentes: recentes.rows
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/table/:table', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists(`_${req.params.table}`, tenant_id);
    const result = await pool.query(`SELECT * FROM ${t} ORDER BY id DESC`);
    res.json(result.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/table/:table', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists(`_${req.params.table}`, tenant_id);
    const keys = Object.keys(req.body); const vals = Object.values(req.body);
    const result = await pool.query(`INSERT INTO ${t} (${keys.join(',')}) VALUES (${keys.map((_,i)=>`$${i+1}`).join(',')}) RETURNING *`, vals);
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/table/:table/:id', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists(`_${req.params.table}`, tenant_id);
    const keys = Object.keys(req.body); const vals = Object.values(req.body);
    const set = keys.map((k,i)=>`${k}=$${i+1}`).join(',');
    const result = await pool.query(`UPDATE ${t} SET ${set} WHERE id=$${keys.length+1} RETURNING *`, [...vals, req.params.id]);
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/table/:table/:id', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists(`_${req.params.table}`, tenant_id);
    await pool.query(`DELETE FROM ${t} WHERE id=$1`, [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/usuarios', auth, async (req, res) => {
  const { tenant_id } = req.user;
  if (!tenant_id) return res.json([]);
  try {
    const t = await ensureTableExists('_usuarios', tenant_id);
    const result = await pool.query(`SELECT id,nome,email,perfil,oab,cargo,ativo,criado_em FROM ${t} ORDER BY id`);
    res.json(result.rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/usuarios', auth, async (req, res) => {
  const { tenant_id } = req.user;
  if (!tenant_id) return res.status(403).json({ error: 'Sem tenant' });
  try {
    const t = await ensureTableExists('_usuarios', tenant_id);
    const { nome, email, senha, perfil='usuario', oab, cargo } = req.body;
    const hash = await bcrypt.hash(senha, 10);
    const result = await pool.query(`INSERT INTO ${t} (nome,email,senha,perfil,oab,cargo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,nome,email,perfil,oab,cargo,ativo`, [nome,email,hash,perfil,oab,cargo]);
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/usuarios/:id', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists('_usuarios', tenant_id);
    const { nome, perfil, oab, cargo, ativo } = req.body;
    const result = await pool.query(`UPDATE ${t} SET nome=$1,perfil=$2,oab=$3,cargo=$4,ativo=$5 WHERE id=$6 RETURNING id,nome,email,perfil,oab,cargo,ativo`, [nome,perfil,oab,cargo,ativo,req.params.id]);
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/usuarios/:id', auth, async (req, res) => {
  const { tenant_id } = req.user;
  try {
    const t = await ensureTableExists('_usuarios', tenant_id);
    await pool.query(`DELETE FROM ${t} WHERE id=$1`, [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/superadmin/stats', auth, async (req, res) => {
  if (req.user.perfil !== 'superadmin') return res.status(403).json({ error: 'Acesso negado' });
  try {
    const t = await ensureTableExists('_saas_tenants');
    const [total, ativos] = await Promise.all([pool.query(`SELECT COUNT(*) FROM ${t}`), pool.query(`SELECT COUNT(*) FROM ${t} WHERE status='ativo'`)]);
    res.json({ total_tenants: parseInt(total.rows[0].count), ativos: parseInt(ativos.rows[0].count) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/superadmin/tenants', auth, async (req, res) => {
  if (req.user.perfil !== 'superadmin') return res.status(403).json({ error: 'Acesso negado' });
  try {
    const t = await ensureTableExists('_saas_tenants');
    res.json((await pool.query(`SELECT * FROM ${t} ORDER BY id DESC`)).rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/superadmin/tenants', auth, async (req, res) => {
  if (req.user.perfil !== 'superadmin') return res.status(403).json({ error: 'Acesso negado' });
  try {
    const t = await ensureTableExists('_saas_tenants');
    const { nome, slug, email_admin, plano='basic' } = req.body;
    const result = await pool.query(`INSERT INTO ${t} (nome,slug,email_admin,plano) VALUES ($1,$2,$3,$4) RETURNING *`, [nome,slug,email_admin,plano]);
    const newTenant = result.rows[0];
    for (const table of TENANT_TABLES) await ensureTableExists(table, newTenant.id);
    const usuTable = await ensureTableExists('_usuarios', newTenant.id);
    const hash = await bcrypt.hash('admin123', 10);
    await pool.query(`INSERT INTO ${usuTable} (nome,email,senha,perfil) VALUES ($1,$2,$3,$4)`, ['Administrador', email_admin, hash, 'admin']);
    res.json(newTenant);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

initGlobalTables().then(() => app.listen(3007, () => console.log('LexJuris backend na porta 3007')));
