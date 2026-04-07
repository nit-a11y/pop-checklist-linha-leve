# ⚙️ Variáveis de Ambiente

## 📄 Arquivos de Configuração

| Arquivo | Propósito |
|---------|-----------|
| `.env` | Configuração local (não versionar) |
| `.env.example` | Template para desenvolvimento |
| `.env.production` | Configuração de produção (VPS) |

---

## 🔧 Variáveis Disponíveis

### PORT
**Descrição:** Porta do servidor Node.js

**Padrão:** `3238`

**Uso:**
```env
PORT=3238
```

**Nota:** Conforme plano de migração, POP usa porta 3238

---

### DATA_PATH
**Descrição:** Caminho absoluto para dados persistentes (VPS)

**Padrão:** `null` (usa paths locais)

**Desenvolvimento:**
```env
# Comentado ou vazio - usa paths locais
# DATA_PATH=
```

**Produção (VPS):**
```env
DATA_PATH=/data/pop
```

**Estrutura criada:**
```
/data/pop/
├── database.sqlite      # Banco de dados
└── uploads/             # Fotos dos checklists
    └── fieldname-1234567890-123456789.jpg
```

---

### FRONTEND_PATH
**Descrição:** Caminho para arquivos estáticos do frontend

**Padrão:** `../frontend` (relativo a backend/)

**Desenvolvimento:**
```env
# Usa padrão - não precisa definir
```

**Produção (VPS):**
```env
FRONTEND_PATH=/var/www/nordesteloc/pop/frontend
```

---

## 📋 Exemplos Completos

### .env.example (Desenvolvimento)
```env
# =====================================================
# CONFIGURAÇÃO POP - Variáveis de Ambiente
# =====================================================
# Copie este arquivo para .env e ajuste os valores

# =====================================================
# PORTA DO SERVIDOR
# =====================================================
# Padrão: 3238 (conforme plano de migração)
PORT=3238

# =====================================================
# CAMINHO DOS DADOS (VPS)
# =====================================================
# Em PRODUÇÃO (VPS): Defina o caminho absoluto
# DATA_PATH=/data/pop
# Em DESENVOLVIMENTO (local): Comente ou deixe vazio
# O sistema detecta automaticamente

# =====================================================
# FRONTEND PATH (geralmente não precisa alterar)
# =====================================================
# FRONTEND_PATH=/var/www/nordesteloc/pop/frontend

# =====================================================
# EXEMPLO .env PARA PRODUÇÃO (VPS)
# =====================================================
# PORT=3238
# DATA_PATH=/data/pop
```

---

### .env (Desenvolvimento Local)
```env
PORT=3238
# DATA_PATH descomentado = usa paths locais
```

**Paths locais usados:**
- Banco: `backend/database/database.sqlite`
- Uploads: `frontend/assets/uploads/`

---

### .env.production (VPS)
```env
PORT=3238
DATA_PATH=/data/pop
```

**Paths de produção:**
- Banco: `/data/pop/database.sqlite`
- Uploads: `/data/pop/uploads/`

---

## 🔒 JWT_SECRET

**Local:** Definido no código (`server.js:216`)

```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'nordeste_pop_secret_2024';
```

**Recomendação para produção:**
```env
JWT_SECRET=seu_segredo_muito_seguro_aqui_2024
```

---

## 🚀 Fluxo de Carregamento

1. `require('dotenv').config()` carrega variáveis do `.env`
2. Se `DATA_PATH` existe:
   - Banco: `{DATA_PATH}/database.sqlite`
   - Uploads: `{DATA_PATH}/uploads/`
3. Se `DATA_PATH` não existe:
   - Banco: `backend/database/database.sqlite`
   - Uploads: `frontend/assets/uploads/`

---

## 📁 .gitignore

**Arquivos que NÃO devem ser versionados:**
```
node_modules/
.env
.env.local
.env.production
backend/database/database.sqlite
backend/database/*.sqlite
frontend/assets/uploads/
```

---
