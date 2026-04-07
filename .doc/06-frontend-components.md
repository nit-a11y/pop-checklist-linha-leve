# 🎨 Frontend - Componentes e Páginas

## 📁 Estrutura de Arquivos Frontend

```
frontend/
├── 📄 index.html          # Dashboard - Lista de equipamentos
├── 📄 login.html          # Tela de login
├── 📄 admin.html          # Painel administrativo
├── 📄 checklist.html      # Formulário de checklist
├── 📄 login_new.html      # Nova versão de login (ativa)
├── 📁 css/
│   ├── 📄 global.css     # Variáveis e reset
│   ├── 📄 layout.css     # Grid e layout
│   ├── 📄 components.css # Botões, cards, modais
│   └── 📄 login.css      # Estilos específicos login
├── 📁 js/
│   ├── 📄 auth.js         # Autenticação + API
│   └── 📁 pages/
│       ├── 📄 dashboard.js   # Lógica do dashboard
│       ├── 📄 checklist.js   # Lógica do formulário
│       └── 📄 admin.js       # Lógica do painel admin
└── 📁 assets/
    └── 📄 faviconpop.ico
```

---

## 📄 Páginas HTML

### index.html - Dashboard
**Props:** Página inicial após login

**Funcionalidades:**
- Lista equipamentos em grid
- Botão para histórico de óleo
- Link para painel admin (se admin)
- Logout

**Scripts:**
```html
<script src="js/auth.js"></script>
<script src="js/pages/dashboard.js"></script>
```

**Elementos principais:**
- `#equipments-list` - Container do grid de equipamentos
- `#welcomeMsg` - Mensagem de boas-vindas
- `#linkPainel` - Link para admin

---

### login.html / login_new.html - Login
**Props:** Autenticação de usuários

**Funcionalidades:**
- Formulário de login
- Validação de credenciais
- Armazenamento de token JWT

**Elementos principais:**
- Form com inputs `username` e `password`
- Botão submit

---

### admin.html - Painel Administrativo
**Props:** Gerenciamento e histórico

**Funcionalidades:**
- **Checklists:** Lista todos os checklists com filtros
- **Manutenção:** Histórico de trocas de óleo
- **Templates:** CRUD de templates (admin only)
- **Equipamentos:** CRUD de equipamentos (admin only)

**Query Params:**
- `?tab=tab-maintenance` - Abre aba de manutenção direto

**Elementos principais:**
- `#tab-checklists` - Lista de checklists
- `#tab-maintenance` - Histórico de óleo
- `#tab-templates` - CRUD templates
- `#tab-equipments` - CRUD equipamentos

**Filtros (Checklists):**
- `#filtroPatrimonio` - Por código de patrimônio
- `#filtroMecanico` - Por nome do mecânico
- `#filtroData` - Por data
- `#filtroManutencao` - Por patrimônio/equipamento (na aba manutenção)

---

### checklist.html - Formulário de Checklist
**Props:** Preenchimento de checklist

**Funcionalidades:**
- Carrega equipamento e template
- Renderiza itens dinamicamente
- Items padrão: select (OK/AVARIA/NÃO VERIFICADO)
- Items de óleo: radio buttons (nível + ação)
- Submissão com meta JSON

**Query Params:**
- `?id={equipment_id}` - ID do equipamento obrigatório

**Elementos principais:**
- `#equip-name` - Nome do equipamento
- `#checklist-items` - Container dos itens
- `#checklist-form` - Formulário

---

## 📁 JavaScript

### auth.js
**Props:** Autenticação centralizada

**Exports:**
```javascript
const Auth = {
  login(username, password),    // Promise<{success, user/error}>
  logout(),                     // Limpa storage e redireciona
  getToken(),                   // string | null
  getUser(),                    // object | null
  checkLogin(),                 // Promise<user | null>
  isAdmin(),                    // boolean
  getAuthHeader()              // {Authorization: 'Bearer ...'}
};

window.api = {
  get(url),                     // Promise<any>
  post(url, data, isFormData),  // Promise<any>
  put(url, data),               // Promise<any>
  delete(url)                   // Promise<any>
};
```

---

### dashboard.js
**Props:** Lógica da página inicial

**Funções:**
```javascript
// Carrega e renderiza equipamentos
async function loadEquipments()

// Renderiza card de equipamento
function renderEquipmentCard(equip)

// Navega para checklist
window.startChecklist(id)
```

**Fluxo:**
1. Verifica login (`Auth.checkLogin()`)
2. Carrega equipamentos (`api.get('/api/equipments')`)
3. Renderiza grid de cards
4. Clique vai para `checklist.html?id={id}`

---

### checklist.js
**Props:** Lógica do formulário de checklist

**Funções principais:**
```javascript
// Renderiza item padrão
function renderStandardItem(item)

// Renderiza item de manutenção de óleo
function renderOilMaintenanceItem(item)

// Processa submissão
async function handleSubmit(e)
```

**Tipos de Item:**

**Standard:**
```html
<select name="answer_${item.id}">
  <option value="OK">✅ OK</option>
  <option value="AVARIA">❌ AVARIA</option>
  <option value="NAO_VERIFICADO">⚠️ NÃO VERIFICADO</option>
</select>
<input name="obs_${item.id}" placeholder="Observações">
```

**Maintenance Oil:**
```html
<!-- Nível -->
<input type="radio" name="oil_level_${item.id}" value="Normal"> Normal
<input type="radio" name="oil_level_${item.id}" value="Baixo"> Baixo
<input type="radio" name="oil_level_${item.id}" value="Critico"> Crítico

<!-- Ação -->
<input type="radio" name="oil_action_${item.id}" value="Nenhuma"> Nenhuma
<input type="radio" name="oil_action_${item.id}" value="Troca Necessaria"> Precisa Trocar
<input type="radio" name="oil_action_${item.id}" value="Troca Realizada"> ✅ Troca Realizada
```

**Formato da Resposta (composta):**
```javascript
finalAnswer = `Nível: ${level} | Ação: ${action}`;
// Ex: "Nível: Normal | Ação: Troca Realizada"
```

---

### admin.js
**Props:** Lógica do painel administrativo

**Seções:**

#### 1. Checklists
```javascript
async function loadChecklists()           // Carrega lista
function renderChecklistsTable(list)      // Renderiza tabela
function applyFilters()                   // Aplica filtros
window.printChecklist(id)                 // Abre modal de impressão
```

#### 2. Manutenção
```javascript
async function loadMaintenanceHistory()     // Carrega histórico
function renderMaintenanceCards(records)  // Renderiza cards
```

**Cálculo de Status:**
```javascript
const nextChange = new Date(lastChange);
nextChange.setMonth(nextChange.getMonth() + 3);
const diffDays = Math.ceil((nextChange - today) / (1000 * 60 * 60 * 24));

if (diffDays < 0)      -> "⚠️ ATRASADO (X dias)"      (vermelho)
else if (diffDays < 15) -> "⏳ ATENÇÃO (Vence em X)"  (amarelo)
else                   -> "✅ EM DIA"                  (verde)
```

#### 3. Templates (Admin only)
```javascript
async function loadTemplates()            // Lista templates
function renderTemplatesList()            // Renderiza lista
function addTplItemRow(label, notes, type) // Adiciona item
window.editTemplate(id)                   // Edita template
window.deleteTemplate(id)                 // Deleta template
```

#### 4. Equipamentos (Admin only)
```javascript
async function loadEquipments()           // Lista equipamentos
function renderEquipmentsList()           // Renderiza lista
window.editEquipment(id)                  // Edita equipamento
window.deleteEquipment(id)                // Deleta equipamento
```

---

## 📁 CSS

### global.css
**Props:** Variáveis e estilos base

```css
:root {
  --primary: #d70b0b;        /* Vermelho Nordeste */
  --primary-dark: #b00909;
  --secondary: #1a1a1a;
  --gray-light: #f5f5f5;
  --gray-medium: #666;
  --gray-dark: #333;
  --white: #fff;
  --success: #22c55e;
  --warning: #f59e0b;
  --danger: #ef4444;
}
```

---

### layout.css
**Props:** Grid e estrutura

**Classes:**
```css
.container        /* Container centralizado */
.grid             /* Grid layout */
.grid-cols-3      /* 3 colunas */
.main-header      /* Header fixo */
.card             /* Card component */
.modal-overlay    /* Fundo de modal */
.modal-content    /* Conteúdo de modal */
.hidden           /* Ocultar elemento */
```

---

### components.css
**Props:** Componentes reutilizáveis

**Botões:**
```css
.btn              /* Botão base */
.btn-primary     /* Vermelho principal */
.btn-outline     /* Contorno */
.btn-danger      /* Vermelho perigo */
```

**Formulários:**
```css
.form-control     /* Input/select base */
.form-group       /* Grupo de campo */
```

**Tabela:**
```css
.table            /* Tabela base */
.table-striped   /* Zebrada */
```

**Cards de Manutenção:**
```css
.maintenance-card /* Card de histórico */
.maint-header    /* Cabeçalho */
.maint-status    /* Badge de status */
.maint-body      /* Conteúdo */
.history-item    /* Item de histórico */
```

---

### login.css
**Props:** Estilos específicos da tela de login

**Layout:**
- Fundo com gradiente
- Card centralizado
- Formulário estilizado
- Logo e branding

---

## 🎨 Sistema de Temas

### Cores por Status

| Status | Cor | Uso |
|--------|-----|-----|
| OK / Em Dia | `#22c55e` (verde) | Respostas OK, trocas em dia |
| Atenção | `#f59e0b` (amarelo) | Vencendo em < 15 dias |
| Atrasado/AVARIA | `#ef4444` (vermelho) | Atrasado, avaria, crítico |
| Primário | `#d70b0b` (vermelho) | Brand Nordeste, botões |

### Ícones e Emojis

| Emoji | Significado |
|-------|-------------|
| ✅ | OK / Aprovado |
| ❌ | AVARIA / Reprovado |
| ⚠️ | Alerta / Atenção |
| 🛢️ | Óleo / Manutenção |
| 🖨️ | Imprimir |
| ✏️ | Editar |
| 🗑️ | Deletar |
| 🚪 | Logout |

---
