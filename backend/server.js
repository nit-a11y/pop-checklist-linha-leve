require('dotenv').config();
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3238;

// Caminhos configuráveis via ambiente (se não existir, usa local)
const DATA_PATH = process.env.DATA_PATH || null; // /data/pop (VPS)
const FRONTEND_PATH = process.env.FRONTEND_PATH || path.join(__dirname, '../frontend');

// Caminho do banco de dados
let dbPath;
if (DATA_PATH) {
    dbPath = path.join(DATA_PATH, 'database.sqlite');
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }
} else {
    dbPath = path.resolve(__dirname, 'database/database.sqlite');
}
const db = new sqlite3.Database(dbPath);

// Caminho de uploads (apenas para imagens de equipamentos)
let uploadDir;
if (DATA_PATH) {
    uploadDir = path.join(DATA_PATH, 'uploads');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
} else {
    uploadDir = path.join(__dirname, '../frontend/assets/uploads/');
    if (!fs.existsSync(uploadDir)){
        fs.mkdirSync(uploadDir, { recursive: true });
    }
}

// Configuração do Multer (apenas para imagens de equipamentos)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname) || '.jpg';
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});
const upload = multer({ storage: storage });

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve arquivos estáticos do frontend
app.use(express.static(FRONTEND_PATH));
// Rota de compatibilidade para linha leve se necessário
app.use('/linha-leve', express.static(FRONTEND_PATH));

// --- HELPERS ASYNC ---
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// ============================================================
// INICIALIZAÇÃO DO BANCO DE DADOS
// ============================================================
async function initDatabase() {
  console.log('🔧 Inicializando banco de dados...');
  
  try {
    // Criar tabela users se não existir
    await runAsync(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'mechanic',
      active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now', 'localtime')),
      last_login DATETIME
    )`);
    
    console.log('✅ Tabela users verificada/criada');
    
    // Verificar se existem usuários
    const userCount = await getAsync('SELECT COUNT(*) as count FROM users');
    
    if (userCount.count === 0) {
      console.log('⚠️ Nenhum usuário encontrado. Criando usuários padrão...');
      
      // Lista de usuários padrão
      const defaultUsers = [
        { username: 'admin', name: 'ADMINISTRADOR', password: '1234', role: 'admin' },
        { username: 'caique', name: 'CAIQUE', password: '1234', role: 'mechanic' },
        { username: 'zaquel', name: 'ZAQUEL', password: '1234', role: 'mechanic' },
        { username: 'gabriel', name: 'GABRIEL', password: '1234', role: 'mechanic' },
        { username: 'rian', name: 'RIAN', password: '1234', role: 'mechanic' },
        { username: 'gustavo', name: 'GUSTAVO', password: '1234', role: 'mechanic' },
        { username: 'ailton', name: 'AILTON', password: '1234', role: 'mechanic' },
        { username: 'ithalo', name: 'ITHALO CORDEIRO', password: '1234', role: 'mechanic' },
        { username: 'leandro', name: 'LEANDRO ANJOS', password: '1234', role: 'mechanic' }
      ];
      
      for (const user of defaultUsers) {
        await runAsync(
          'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
          [user.username, user.password, user.name, user.role]
        );
        console.log(`   ✅ Usuário criado: ${user.name} (${user.role})`);
      }
      
      console.log(`🎉 ${defaultUsers.length} usuários criados com sucesso!`);
      console.log('🔑 Senha padrão para todos: 1234');
    } else {
      console.log(`✅ ${userCount.count} usuários já existem no banco.`);
    }
    
    // Criar outras tabelas necessárias
    await runAsync(`CREATE TABLE IF NOT EXISTS equipments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      image TEXT,
      default_template_id INTEGER
    )`);
    
    await runAsync(`CREATE TABLE IF NOT EXISTS checklist_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT
    )`);
    
    await runAsync(`CREATE TABLE IF NOT EXISTS checklist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_id INTEGER,
      ordinal INTEGER,
      label TEXT NOT NULL,
      notes TEXT,
      item_type TEXT DEFAULT 'standard',
      FOREIGN KEY(template_id) REFERENCES checklist_templates(id)
    )`);
    
    await runAsync(`CREATE TABLE IF NOT EXISTS checklists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipment_id INTEGER,
      template_id INTEGER,
      patrimonio TEXT,
      cliente_nome TEXT,
      responsavel TEXT,
      created_at DATETIME DEFAULT (datetime('now', 'localtime'))
    )`);
    
    await runAsync(`CREATE TABLE IF NOT EXISTS checklist_item_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      checklist_id INTEGER,
      item_id INTEGER,
      answer TEXT,
      obs TEXT,
      FOREIGN KEY(checklist_id) REFERENCES checklists(id),
      FOREIGN KEY(item_id) REFERENCES checklist_items(id)
    )`);
    
    await runAsync(`CREATE TABLE IF NOT EXISTS checklist_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      checklist_id INTEGER,
      item_answer_id INTEGER,
      filepath TEXT,
      FOREIGN KEY(checklist_id) REFERENCES checklists(id),
      FOREIGN KEY(item_answer_id) REFERENCES checklist_item_answers(id)
    )`);
    
    console.log('✅ Todas as tabelas verificadas/criadas');
    console.log('🚀 Banco de dados pronto!');
    
  } catch (error) {
    console.error('❌ Erro ao inicializar banco:', error);
  }
}

// Executar inicialização
initDatabase();

// ============================================================
// AUTENTICAÇÃO JWT
// ============================================================
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const JWT_SECRET = process.env.JWT_SECRET || 'nordeste_pop_secret_2024';

// Middleware de autenticação
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido ou expirado' });
    }
    req.user = user;
    next();
  });
}

// Middleware opcional (não falha se não tiver token)
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token) {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (!err) {
        req.user = user;
      }
    });
  }
  next();
}

// Rota de Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Usuário e senha obrigatórios' });
    }
    
    // Buscar usuário (case-insensitive)
    const user = await getAsync('SELECT * FROM users WHERE LOWER(username) = ? AND active = 1', [username.toLowerCase()]);
    
    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }
    
    const validPassword = password === user.password;
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }
    
    // Atualizar último login
    await runAsync('UPDATE users SET last_login = datetime("now") WHERE id = ?', [user.id]);
    
    // Gerar token
    const token = jwt.sign(
      { id: user.id, username: user.username, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      }
    });
  } catch (e) {
    console.error('Erro no login:', e);
    res.status(500).json({ error: 'Erro ao processar login' });
  }
});

// Rota de Logout (client-side token invalidation)
app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  res.json({ success: true, message: 'Logout realizado' });
});

// Verificar token válido
app.get('/api/auth/verify', authenticateToken, async (req, res) => {
  res.json({ valid: true, user: req.user });
});

// Listar usuários (apenas admin)
app.get('/api/auth/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  const users = await allAsync('SELECT id, username, name, role, active, created_at, last_login FROM users ORDER BY name');
  res.json(users);
});

// Criar usuário (apenas admin)
app.post('/api/auth/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  try {
    const { username, password, name, role } = req.body;
    
    if (!username || !password || !name) {
      return res.status(400).json({ error: 'Dados obrigatórios' });
    }
    
    const existing = await getAsync('SELECT id FROM users WHERE username = ?', [username]);
    if (existing) {
      return res.status(400).json({ error: 'Usuário já existe' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await runAsync(
      'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, name, role || 'mechanic']
    );
    
    res.json({ success: true, id: result.lastID });
  } catch (e) {
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

// Atualizar usuário (apenas admin)
app.put('/api/auth/users/:id', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  try {
    const { id } = req.params;
    const { name, role, active, password } = req.body;
    
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await runAsync(
        'UPDATE users SET name = ?, role = ?, active = ?, password = ? WHERE id = ?',
        [name, role, active, hashedPassword, id]
      );
    } else {
      await runAsync(
        'UPDATE users SET name = ?, role = ?, active = ? WHERE id = ?',
        [name, role, active, id]
      );
    }
    
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

// Excluir usuário (apenas admin)
app.delete('/api/auth/users/:id', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  try {
    await runAsync('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Erro ao excluir usuário' });
  }
});

// --- ROTAS API ---

// 1. Listar Equipamentos (público para dashboard)
app.get('/api/equipments', async (req, res) => {
  try {
    const rows = await allAsync(`
      SELECT e.*, t.name as default_template_name 
      FROM equipments e 
      LEFT JOIN checklist_templates t ON e.default_template_id = t.id
    `);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 1.1 Obter Equipamento Único (protegido)
app.get('/api/admin/equipments/:id', authenticateToken, async (req, res) => {
  try {
    const row = await getAsync('SELECT * FROM equipments WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 1.2 Criar/Atualizar Equipamento (protegido)
app.post('/api/admin/equipments', authenticateToken, async (req, res) => {
  try {
    const { id, name, default_template_id } = req.body;

    if (id) {
      await runAsync(
        `UPDATE equipments SET name = ?, default_template_id = ? WHERE id = ?`,
        [name, default_template_id, id]
      );
      res.json({ success: true });
    } else {
      const result = await runAsync(
        `INSERT INTO equipments (name, default_template_id) VALUES (?, ?)`,
        [name, default_template_id]
      );
      res.json({ success: true, id: result.lastID });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/equipments/:id', async (req, res) => {
  try {
    await runAsync('DELETE FROM equipments WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Templates CRUD
app.get('/api/templates_list', async (req, res) => {
  try {
    const rows = await allAsync('SELECT * FROM checklist_templates');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/templates/:id', authenticateToken, async (req, res) => {
  try {
    const tpl = await getAsync('SELECT * FROM checklist_templates WHERE id = ?', [req.params.id]);
    if (!tpl) return res.status(404).json({error: "Not found"});
    
    // Inclui item_type na query
    const items = await allAsync('SELECT * FROM checklist_items WHERE template_id = ? ORDER BY ordinal', [tpl.id]);
    res.json({ ...tpl, items });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/templates/:id/items', async (req, res) => {
  try {
    // Inclui item_type na query
    const items = await allAsync('SELECT * FROM checklist_items WHERE template_id = ? ORDER BY ordinal', [req.params.id]);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/templates', authenticateToken, async (req, res) => {
  try {
    const { name, description, items } = req.body;
    const tplRes = await runAsync('INSERT INTO checklist_templates (name, description) VALUES (?, ?)', [name, description]);
    const tplId = tplRes.lastID;
    
    if (items && items.length) {
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        await runAsync('INSERT INTO checklist_items (template_id, label, notes, ordinal, item_type) VALUES (?, ?, ?, ?, ?)', 
          [tplId, item.label, item.notes, idx + 1, item.item_type || 'standard']);
      }
    }
    res.json({ success: true, id: tplId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/templates/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, items } = req.body;
    const tplId = req.params.id;

    await runAsync('UPDATE checklist_templates SET name = ?, description = ? WHERE id = ?', [name, description, tplId]);
    await runAsync('DELETE FROM checklist_items WHERE template_id = ?', [tplId]);
    
    if (items && items.length) {
      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        await runAsync('INSERT INTO checklist_items (template_id, label, notes, ordinal, item_type) VALUES (?, ?, ?, ?, ?)', 
          [tplId, item.label, item.notes, idx + 1, item.item_type || 'standard']);
      }
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/templates/:id', authenticateToken, async (req, res) => {
  try {
    await runAsync('DELETE FROM checklist_items WHERE template_id = ?', [req.params.id]);
    await runAsync('DELETE FROM checklist_templates WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Checklists
app.get('/api/equipments/:id/template', optionalAuth, async (req, res) => {
  try {
    const equipId = req.params.id;
    const equipment = await getAsync('SELECT * FROM equipments WHERE id = ?', [equipId]);
    if (!equipment) return res.status(404).json({ error: "Equipamento não encontrado" });
    
    // IMPORTANTE: Incluir item_type
    const items = await allAsync('SELECT * FROM checklist_items WHERE template_id = ? ORDER BY ordinal', [equipment.default_template_id]);
    res.json({ equipment, items });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Criar checklist (requer autenticação)
app.post('/api/checklists', authenticateToken, async (req, res) => {
  try {
    const meta = JSON.parse(req.body.meta);
    
    // 1. Criar Checklist (usa o nome do usuário logado)
    const checklistInfo = await runAsync(
      `INSERT INTO checklists (equipment_id, template_id, patrimonio, cliente_nome, responsavel, created_at) VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))`,
      [meta.equipment_id, meta.template_id, meta.patrimonio, meta.cliente_nome, req.user.name]
    );
    const checklistId = checklistInfo.lastID;

    // 2. Processar Respostas (sem fotos)
    for (const ans of meta.answers) {
      await runAsync(
        `INSERT INTO checklist_item_answers (checklist_id, item_id, answer, obs) VALUES (?, ?, ?, ?)`,
        [checklistId, ans.item_id, ans.answer, ans.obs]
      );
    }

    res.json({ success: true, id: checklistId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Listar todos os checklists (protegido - apenas para admin)
app.get('/api/checklists', authenticateToken, async (req, res) => {
  try {
    // Se não for admin, filtra pelo usuário
    let query = '';
    let params = [];
    
    if (req.user.role === 'admin') {
      query = `
        SELECT c.*, e.name as equipment_name, e.image as equipment_image
        FROM checklists c 
        LEFT JOIN equipments e ON c.equipment_id = e.id 
        ORDER BY c.created_at DESC
      `;
    } else {
      query = `
        SELECT c.*, e.name as equipment_name, e.image as equipment_image
        FROM checklists c 
        LEFT JOIN equipments e ON c.equipment_id = e.id 
        WHERE c.responsavel = ?
        ORDER BY c.created_at DESC
      `;
      params = [req.user.name];
    }
    
    const rows = await allAsync(query, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Detalhes de um checklist (protegido)
app.get('/api/checklists/:id', authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;
    
    // 1. Dados Básicos
    const checklist = await getAsync(`
      SELECT c.*, e.name as equipment_name, e.image as equipment_image 
      FROM checklists c LEFT JOIN equipments e ON c.equipment_id = e.id WHERE c.id = ?
    `, [id]);
    
    if (!checklist) return res.status(404).json({error: "Not found"});

    // 2. Respostas
    const answers = await allAsync(`
      SELECT a.*, i.label, i.item_type
      FROM checklist_item_answers a 
      JOIN checklist_items i ON a.item_id = i.id 
      WHERE a.checklist_id = ?
      ORDER BY i.ordinal
    `, [id]);
    
    // 3. Busca TODAS as fotos deste checklist de uma vez (Mais eficiente)
    const allPhotos = await allAsync('SELECT * FROM checklist_photos WHERE checklist_id = ?', [id]);
        
    // 4. Associa as fotos às respostas corretas em memória
    answers.forEach(a => {
        a.photos = allPhotos.filter(p => p.item_answer_id === a.id).map(p => ({
            filepath: p.filepath
        }));
    });

    res.json({ checklist, answers });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 4. Histórico de Manutenção de Óleo (protegido)
app.get('/api/admin/maintenance_history', authenticateToken, async (req, res) => {
  try {
    const sql = `
      SELECT 
        c.patrimonio,
        c.created_at,
        c.id as checklist_id,
        c.responsavel,
        e.name as equipment_name,
        e.image as equipment_image,
        i.label as item_label,
        a.answer,
        a.obs
      FROM checklist_item_answers a
      JOIN checklists c ON a.checklist_id = c.id
      JOIN checklist_items i ON a.item_id = i.id
      LEFT JOIN equipments e ON c.equipment_id = e.id
      WHERE i.item_type = 'maintenance_oil'
      AND a.answer LIKE '%Troca Realizada%'
      ORDER BY c.created_at DESC
    `;

    const rows = await allAsync(sql);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/assets')) {
        res.sendFile(path.join(FRONTEND_PATH, 'index.html'));
    } else {
        res.status(404).json({ error: 'Not found' });
    }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});