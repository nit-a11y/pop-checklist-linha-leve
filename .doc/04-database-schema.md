# 🗄️ Database Schema

## 📊 Diagrama ERD

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│     users       │     │ checklist_templates  │     │    equipments   │
├─────────────────┤     ├──────────────────────┤     ├─────────────────┤
│ PK id           │     │ PK id                │     │ PK id           │
│ username        │     │ name                 │     │ name            │
│ password        │     │ description          │     │ image           │
│ name            │     └──────────────────────┘     │ default_template│
│ role            │              │                    └─────────────────┘
│ active          │              │                           │
│ created_at      │              │                           │
│ last_login      │     ┌────────┴────────┐                  │
└─────────────────┘     │  checklist_items  │                  │
                        ├───────────────────┤                  │
                        │ PK id             │                  │
                        │ FK template_id    │◄─────────────────┘
                        │ ordinal           │
                        │ label             │
                        │ notes             │
                        │ requires_photo    │
                        │ item_type         │
                        └───────────────────┘
                                 │
                                 │
                        ┌────────┴────────┐
                        │    checklists     │
                        ├───────────────────┤
                        │ PK id             │
                        │ FK equipment_id   │◄─────────────────┐
                        │ FK template_id    │                  │
                        │ patrimonio        │                  │
                        │ cliente_nome      │                  │
                        │ responsavel       │                  │
                        │ created_at        │                  │
                        └───────────────────┘                  │
                                 │                             │
                                 │                             │
                        ┌────────┴────────┐                   │
                        │checklist_item_ans │                   │
                        ├───────────────────┤                   │
                        │ PK id             │                   │
                        │ FK checklist_id   │                   │
                        │ FK item_id        │◄──────────────────┘
                        │ answer            │
                        │ obs               │
                        └───────────────────┘
                                 │
                                 │
                        ┌────────┴────────┐
                        │ checklist_photos  │
                        ├───────────────────┤
                        │ PK id             │
                        │ FK checklist_id   │
                        │ FK item_answer_id │
                        │ filepath          │
                        └───────────────────┘
```

---

## 📋 Tabelas

### 1. users
Armazena usuários do sistema

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'mechanic',
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT (datetime('now', 'localtime')),
  last_login DATETIME
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único (auto-incremento) |
| username | TEXT | Login único (case-insensitive) |
| password | TEXT | Senha (plaintext no seed, hash em novos) |
| name | TEXT | Nome completo do usuário |
| role | TEXT | `admin` ou `mechanic` |
| active | INTEGER | 1=ativo, 0=inativo |
| created_at | DATETIME | Data de criação |
| last_login | DATETIME | Último acesso |

**Índices implícitos:**
- PRIMARY KEY em `id`
- UNIQUE em `username`

---

### 2. equipments
Cadastro de equipamentos disponíveis

```sql
CREATE TABLE equipments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  image TEXT,
  default_template_id INTEGER
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| name | TEXT | Nome do equipamento |
| image | TEXT | URL da imagem (placeholder ou path) |
| default_template_id | INTEGER | ID do template padrão |

---

### 3. checklist_templates
Modelos de checklist

```sql
CREATE TABLE checklist_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| name | TEXT | Nome do template |
| description | TEXT | Descrição/detahamento |

---

### 4. checklist_items
Itens/perguntas de cada template

```sql
CREATE TABLE checklist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER,
  ordinal INTEGER,
  label TEXT NOT NULL,
  notes TEXT,
  requires_photo INTEGER DEFAULT 1,
  item_type TEXT DEFAULT 'standard',
  FOREIGN KEY(template_id) REFERENCES checklist_templates(id)
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| template_id | INTEGER | FK para template |
| ordinal | INTEGER | Ordem de exibição |
| label | TEXT | Texto da pergunta |
| notes | TEXT | Notas/instruções |
| requires_photo | INTEGER | 1=requer foto, 0=não |
| item_type | TEXT | `standard` ou `maintenance_oil` |

**Tipos de Item:**
- `standard` - Item comum (OK/AVARIA/NÃO VERIFICADO)
- `maintenance_oil` - Item de manutenção de óleo (nível + ação)

---

### 5. checklists
Instâncias de checklist preenchidos

```sql
CREATE TABLE checklists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER,
  template_id INTEGER,
  patrimonio TEXT,
  cliente_nome TEXT,
  responsavel TEXT,
  created_at DATETIME DEFAULT (datetime('now', 'localtime'))
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| equipment_id | INTEGER | FK para equipamento |
| template_id | INTEGER | FK para template usado |
| patrimonio | TEXT | Código do patrimônio |
| cliente_nome | TEXT | Nome do cliente |
| responsavel | TEXT | Nome do mecânico |
| created_at | DATETIME | Data/hora do checklist |

---

### 6. checklist_item_answers
Respostas de cada item do checklist

```sql
CREATE TABLE checklist_item_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  checklist_id INTEGER,
  item_id INTEGER,
  answer TEXT,
  obs TEXT,
  FOREIGN KEY(checklist_id) REFERENCES checklists(id),
  FOREIGN KEY(item_id) REFERENCES checklist_items(id)
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| checklist_id | INTEGER | FK para checklist |
| item_id | INTEGER | FK para item do template |
| answer | TEXT | Resposta (OK/AVARIA/ou composta para óleo) |
| obs | TEXT | Observações livres |

**Formatos de Answer:**
- Padrão: `OK`, `AVARIA`, `NÃO VERIFICADO`
- Óleo: `Nível: {Normal/Baixo/Crítico} | Ação: {Nenhuma/Precisa Trocar/Troca Realizada}`

---

### 7. checklist_photos
Fotos anexadas às respostas

```sql
CREATE TABLE checklist_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  checklist_id INTEGER,
  item_answer_id INTEGER,
  filepath TEXT,
  FOREIGN KEY(checklist_id) REFERENCES checklists(id),
  FOREIGN KEY(item_answer_id) REFERENCES checklist_item_answers(id)
);
```

**Campos:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INTEGER | ID único |
| checklist_id | INTEGER | FK para checklist |
| item_answer_id | INTEGER | FK para resposta específica |
| filepath | TEXT | Path ou URL da foto |

---

## 🔗 Relacionamentos

| Tabela | Relação | Tabela | Tipo |
|--------|---------|--------|------|
| equipments | 1:N | checklists | Um equipamento pode ter vários checklists |
| equipments | N:1 | checklist_templates | Um equipamento usa um template padrão |
| checklist_templates | 1:N | checklist_items | Um template tem vários itens |
| checklist_templates | 1:N | checklists | Um template pode ser usado em vários checklists |
| checklists | 1:N | checklist_item_answers | Um checklist tem várias respostas |
| checklist_items | 1:N | checklist_item_answers | Um item pode ter várias respostas (histórico) |
| checklist_item_answers | 1:N | checklist_photos | Uma resposta pode ter várias fotos |
| checklists | 1:N | checklist_photos | Um checklist pode ter várias fotos |

---

## 📈 Consultas Comuns

### Checklists por mecânico
```sql
SELECT * FROM checklists 
WHERE responsavel = 'CAIQUE' 
ORDER BY created_at DESC;
```

### Histórico de manutenção de óleo
```sql
SELECT c.patrimonio, c.created_at, c.responsavel, 
       e.name as equipment_name, i.label as item_label,
       a.answer, a.obs
FROM checklist_item_answers a
JOIN checklists c ON a.checklist_id = c.id
JOIN checklist_items i ON a.item_id = i.id
LEFT JOIN equipments e ON c.equipment_id = e.id
WHERE i.item_type = 'maintenance_oil'
AND a.answer LIKE '%Troca Realizada%'
ORDER BY c.created_at DESC;
```

### Próximas trocas de óleo (agrupado por patrimônio)
```sql
SELECT patrimonio, MAX(created_at) as last_change
FROM checklists c
JOIN checklist_item_answers a ON c.id = a.checklist_id
JOIN checklist_items i ON a.item_id = i.id
WHERE i.item_type = 'maintenance_oil'
AND a.answer LIKE '%Troca Realizada%'
GROUP BY patrimonio;
```

---
