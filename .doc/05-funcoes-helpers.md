# ⚙️ Funções e Helpers

## 🔧 Helpers Async (server.js)

### `runAsync(sql, params)`
Executa INSERT/UPDATE/DELETE e retorna `this` (último ID, changes)

**Local:** `backend/server.js:66-73`

```javascript
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);  // this.lastID, this.changes
    });
  });
}
```

**Uso:**
```javascript
const result = await runAsync(
  'INSERT INTO users (name) VALUES (?)',
  ['João']
);
console.log(result.lastID);  // ID inserido
```

---

### `allAsync(sql, params)`
Executa SELECT que retorna múltiplas linhas

**Local:** `backend/server.js:75-82`

```javascript
function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
```

**Uso:**
```javascript
const users = await allAsync('SELECT * FROM users WHERE active = ?', [1]);
```

---

### `getAsync(sql, params)`
Executa SELECT que retorna uma única linha

**Local:** `backend/server.js:84-91`

```javascript
function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}
```

**Uso:**
```javascript
const user = await getAsync('SELECT * FROM users WHERE id = ?', [1]);
```

---

## 🔐 Middlewares de Autenticação

### `authenticateToken(req, res, next)`
Valida JWT e injeta usuário na requisição

**Local:** `backend/server.js:219-234`

```javascript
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
```

**Headers esperados:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

### `optionalAuth(req, res, next)`
Tenta validar token mas não falha se não houver

**Local:** `backend/server.js:237-249`

```javascript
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
```

**Uso:** Rotas que funcionam com ou sem login

---

## 🔧 Inicialização do Banco

### `initDatabase()`
Cria tabelas e popula dados padrão

**Local:** `backend/server.js:96-206`

**Ações:**
1. Cria tabela `users`
2. Verifica se existem usuários
3. Se vazio, cria 9 usuários padrão
4. Cria tabela `equipments`
5. Cria tabela `checklist_templates`
6. Cria tabela `checklist_items`
7. Cria tabela `checklists`
8. Cria tabela `checklist_item_answers`
9. Cria tabela `checklist_photos`

**Usuários padrão criados:**
- admin / 1234 (role: admin)
- caique / 1234 (role: mechanic)
- zaquel / 1234 (role: mechanic)
- gabriel / 1234 (role: mechanic)
- rian / 1234 (role: mechanic)
- gustavo / 1234 (role: mechanic)
- ailton / 1234 (role: mechanic)
- ithalo / 1234 (role: mechanic)
- leandro / 1234 (role: mechanic)

---

## 🌐 API Helper (Frontend)

### `window.api` - Objeto global

**Local:** `frontend/js/auth.js:81-122`

```javascript
window.api = {
  async get(url),
  async post(url, data, isFormData),
  async put(url, data),
  async delete(url)
};
```

---

### `api.get(url)`
Faz requisição GET com auth header

```javascript
// Exemplo
const users = await api.get('/api/auth/users');
```

---

### `api.post(url, data, isFormData)`
Faz requisição POST

**Parâmetros:**
- `url` - Endpoint
- `data` - Objeto ou FormData
- `isFormData` - true se for multipart

```javascript
// JSON
const result = await api.post('/api/auth/login', {
  username: 'caique',
  password: '1234'
});

// FormData
const formData = new FormData();
formData.append('meta', JSON.stringify(meta));
const result = await api.post('/api/checklists', formData, true);
```

---

### `api.put(url, data)`
Faz requisição PUT

```javascript
await api.put(`/api/admin/templates/${id}`, {
  name: 'Novo nome',
  items: [...]
});
```

---

### `api.delete(url)`
Faz requisição DELETE

```javascript
await api.delete(`/api/admin/equipments/${id}`);
```

---

## 👤 Auth Helper (Frontend)

### `Auth` - Objeto global

**Local:** `frontend/js/auth.js:1-78`

```javascript
const Auth = {
  KEY: 'nordeste_pop_token',           // Chave localStorage token
  USER_KEY: 'nordeste_pop_user',       // Chave localStorage user
  
  login(username, password),             // Login
  logout(),                              // Logout
  getToken(),                            // Pega token
  getUser(),                             // Pega usuário
  checkLogin(),                          // Verifica token válido
  isAdmin(),                             // Verifica se é admin
  getAuthHeader()                        // Retorna headers de auth
};
```

---

### `Auth.login(username, password)`
Realiza login e armazena dados

**Retorno:**
```javascript
{
  success: true,
  user: { id, username, name, role }
}
// ou
{
  success: false,
  error: 'Mensagem de erro'
}
```

---

### `Auth.checkLogin()`
Verifica se usuário está logado e token é válido

**Retorna:** Objeto user ou `null` (redireciona para login se inválido)

---

### `Auth.isAdmin()`
Verifica se usuário logado é admin

```javascript
if (Auth.isAdmin()) {
  // Mostra opções de admin
}
```

---

## 📂 Configuração de Paths

### Variáveis de Path (server.js)

**Local:** `backend/server.js:12-41`

```javascript
// Caminhos configuráveis via ambiente
const DATA_PATH = process.env.DATA_PATH || null;  // /data/pop (VPS)
const FRONTEND_PATH = process.env.FRONTEND_PATH || path.join(__dirname, '../frontend');

// Banco de dados
let dbPath;
if (DATA_PATH) {
    dbPath = path.join(DATA_PATH, 'database.sqlite');
} else {
    dbPath = path.resolve(__dirname, 'database/database.sqlite');
}

// Uploads
let uploadDir;
if (DATA_PATH) {
    uploadDir = path.join(DATA_PATH, 'uploads');
} else {
    uploadDir = path.join(__dirname, '../frontend/assets/uploads/');
}
```

**Comportamento:**
- Sem `DATA_PATH` → Usa paths locais (desenvolvimento)
- Com `DATA_PATH` → Usa paths absolutos (produção VPS)

---

## 📤 Multer Config

### Configuração de Upload

**Local:** `backend/server.js:44-54`

```javascript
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
```

**Nome do arquivo gerado:**
```
fieldname-1234567890-123456789.jpg
```

---
