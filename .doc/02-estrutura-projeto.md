# 📁 Estrutura do Projeto

## 🗂️ Árvore de Diretórios

```
c:\Users\NL - NIT\Desktop\Ecossitema\pop/
├── 📄 .env                      # Variáveis de ambiente (não versionar)
├── 📄 .env.example              # Template de variáveis de ambiente
├── 📄 .env.production           # Configuração de produção
├── 📄 .gitignore                # Arquivos ignorados pelo Git
├── 📄 package.json              # Dependências e scripts
├── 📄 package-lock.json         # Lock de dependências
├── 📄 README.md                 # README do projeto
├── 📄 faviconpop.ico            # Favicon do sistema
├── 📄 faviconpop.png            # Favicon PNG
├── 📄 PLANO_EXECUCAO_COMPLETO_PARA_MIGRAR_HOSTINGER.md  # Plano de migração
│
├── 📁 .agent/                   # Antigravity Kit (automático)
│   ├── ARCHITECTURE.md
│   ├── mcp_config.json
│   ├── 📁 .shared/
│   ├── 📁 agents/
│   ├── 📁 rules/
│   ├── 📁 scripts/
│   ├── 📁 skills/
│   └── 📁 workflows/
│
├── 📁 backend/                  # Backend Node.js + Express
│   ├── 📄 server.js             # Servidor principal (APIs + Auth)
│   └── 📁 database/
│       ├── 📄 create_users.js   # Criar usuários padrão
│       ├── 📄 database.sqlite    # Banco SQLite (dados)
│       ├── 📄 fix_admin.js      # Corrigir usuário admin
│       ├── 📄 init.js           # Inicialização do schema
│       ├── 📄 populate_checklists.js  # Seed de templates e dados
│       ├── 📄 populate_linha_leve.js  # Seed específico linha leve
│       ├── 📄 reset_passwords.js      # Reset de senhas
│       └── 📄 test_login.js     # Teste de login
│
├── 📁 frontend/                 # Frontend HTML + CSS + JS
│   ├── 📄 admin.html            # Painel administrativo
│   ├── 📄 checklist.html        # Formulário de checklist
│   ├── 📄 index.html            # Dashboard (home)
│   ├── 📄 login.html            # Tela de login
│   ├── 📄 login_new.html        # Nova tela de login (ativo)
│   ├── 📄 desktop.ini           # Config Windows
│   │
│   ├── 📁 assets/
│   │   └── 📄 faviconpop.ico    # Favicon
│   │
│   ├── 📁 css/
│   │   ├── 📄 components.css    # Componentes UI
│   │   ├── 📄 global.css        # Estilos globais
│   │   ├── 📄 layout.css        # Layout e grid
│   │   └── 📄 login.css         # Estilos específicos login
│   │
│   └── 📁 js/
│       ├── 📄 auth.js            # Autenticação JWT + API helper
│       ├── 📄 desktop.ini
│       └── 📁 pages/
│           ├── 📄 admin.js       # Lógica do painel admin
│           ├── 📄 checklist.js   # Lógica do formulário
│           └── 📄 dashboard.js   # Lógica do dashboard
│
└── 📁 node_modules/             # Dependências npm (não versionar)
```

## 📦 Dependências (package.json)

```json
{
  "name": "nordeste-cademy",
  "version": "1.0.0",
  "description": "Sistema de Checklist Linha Leve",
  "main": "backend/server.js",
  "scripts": {
    "start": "node backend/server.js",
    "init-db": "node backend/database/init.js",
    "populate-db": "node backend/database/populate_checklists.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",        // Hash de senhas
    "cors": "^2.8.5",           // CORS
    "dotenv": "^16.4.1",        // Variáveis de ambiente
    "express": "^4.18.2",       // Framework web
    "jsonwebtoken": "^9.0.3",   // JWT para auth
    "multer": "^1.4.5-lts.1",   // Upload de arquivos
    "sqlite3": "^5.1.7"         // Banco SQLite
  }
}
```

## 🔧 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm start` | Inicia o servidor Node.js |
| `npm run init-db` | Inicializa o schema do banco |
| `npm run populate-db` | Popula templates e dados de exemplo |

## 📝 Arquivos de Configuração

### .env.example
```
PORT=3238
# DATA_PATH=/data/pop  # Descomente para VPS
```

### .env.production
```
PORT=3238
DATA_PATH=/data/pop
```

### .gitignore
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
