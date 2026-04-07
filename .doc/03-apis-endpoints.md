# 🌐 APIs e Endpoints

## 📌 Base URL

```
Local: http://localhost:3238
Produção: https://pop.nordesteloc.com.br
```

## 🔐 Autenticação JWT

Todas as rotas admin/protegidas requerem header:
```
Authorization: Bearer <token>
```

---

## 🔑 AUTENTICAÇÃO

### POST `/api/auth/login`
Realiza login e retorna token JWT

**Body:**
```json
{
  "username": "caique",
  "password": "1234"
}
```

**Response 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 2,
    "username": "caique",
    "name": "CAIQUE",
    "role": "mechanic"
  }
}
```

**Errors:**
- `400` - Usuário e senha obrigatórios
- `401` - Usuário não encontrado ou senha incorreta
- `500` - Erro ao processar login

---

### POST `/api/auth/logout`
Logout (invalidação client-side)

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "success": true,
  "message": "Logout realizado"
}
```

---

### GET `/api/auth/verify`
Verifica se token é válido

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "valid": true,
  "user": {
    "id": 2,
    "username": "caique",
    "name": "CAIQUE",
    "role": "mechanic"
  }
}
```

---

## 👥 USUÁRIOS (Admin)

### GET `/api/auth/users`
Lista todos os usuários

**Headers:** `Authorization: Bearer <token>`
**Permissão:** Apenas `admin`

**Response 200:**
```json
[
  {
    "id": 1,
    "username": "admin",
    "name": "ADMINISTRADOR",
    "role": "admin",
    "active": 1,
    "created_at": "2026-04-07 08:30:00",
    "last_login": "2026-04-07 09:00:00"
  }
]
```

---

### POST `/api/auth/users`
Cria novo usuário

**Headers:** `Authorization: Bearer <token>`
**Permissão:** Apenas `admin`

**Body:**
```json
{
  "username": "novo",
  "password": "senha123",
  "name": "NOVO USUÁRIO",
  "role": "mechanic"
}
```

**Response 200:**
```json
{
  "success": true,
  "id": 10
}
```

---

### PUT `/api/auth/users/:id`
Atualiza usuário

**Headers:** `Authorization: Bearer <token>`
**Permissão:** Apenas `admin`

**Body:**
```json
{
  "name": "NOME ATUALIZADO",
  "role": "mechanic",
  "active": 1,
  "password": "nova_senha"  // opcional
}
```

---

### DELETE `/api/auth/users/:id`
Exclui usuário

**Headers:** `Authorization: Bearer <token>`
**Permissão:** Apenas `admin`

---

## 🏭 EQUIPAMENTOS

### GET `/api/equipments`
Lista todos os equipamentos (público)

**Response 200:**
```json
[
  {
    "id": 1,
    "name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
    "image": "https://placehold.co/100x100?text=Foto",
    "default_template_id": 1,
    "default_template_name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG"
  }
]
```

---

### GET `/api/admin/equipments/:id`
Obtém equipamento específico

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "id": 1,
  "name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
  "image": "https://...",
  "default_template_id": 1
}
```

---

### POST `/api/admin/equipments`
Cria ou atualiza equipamento

**Headers:** `Authorization: Bearer <token>`
**Content-Type:** `multipart/form-data`

**Fields:**
- `id` (opcional) - Se informado, atualiza
- `name` - Nome do equipamento
- `default_template_id` - ID do template padrão
- `image` - Arquivo de imagem (opcional)

**Response 200:**
```json
{
  "success": true,
  "id": 5
}
```

---

### DELETE `/api/admin/equipments/:id`
Exclui equipamento

---

## 📋 TEMPLATES DE CHECKLIST

### GET `/api/templates_list`
Lista todos os templates (público)

**Response 200:**
```json
[
  {
    "id": 1,
    "name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
    "description": "Inspeção visual e operacional - Elétrica"
  }
]
```

---

### GET `/api/admin/templates/:id`
Obtém template com itens

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "id": 1,
  "name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
  "description": "Inspeção visual e operacional - Elétrica",
  "items": [
    {
      "id": 1,
      "template_id": 1,
      "ordinal": 1,
      "label": "Verificar o visual geral do equipamento",
      "notes": "",
      "item_type": "standard"
    }
  ]
}
```

---

### GET `/api/templates/:id/items`
Obtém apenas os itens de um template

**Response 200:**
```json
[
  {
    "id": 1,
    "template_id": 1,
    "ordinal": 1,
    "label": "Verificar o visual geral do equipamento",
    "notes": "",
    "item_type": "standard"
  }
]
```

---

### POST `/api/admin/templates`
Cria novo template com itens

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "name": "NOVO TEMPLATE",
  "description": "Descrição",
  "items": [
    {
      "label": "Item 1",
      "notes": "Observação",
      "item_type": "standard"
    },
    {
      "label": "Verificar óleo",
      "notes": "",
      "item_type": "maintenance_oil"
    }
  ]
}
```

---

### PUT `/api/admin/templates/:id`
Atualiza template (deleta e recria itens)

**Headers:** `Authorization: Bearer <token>`

**Body:** Mesmo formato do POST

---

### DELETE `/api/admin/templates/:id`
Exclui template e seus itens

**Headers:** `Authorization: Bearer <token>`

---

## ✅ CHECKLISTS

### GET `/api/equipments/:id/template`
Obtém equipamento + itens do template padrão

**Auth:** Opcional (opcionalAuth middleware)

**Response 200:**
```json
{
  "equipment": {
    "id": 1,
    "name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
    "default_template_id": 1
  },
  "items": [...]
}
```

---

### POST `/api/checklists`
Cria novo checklist

**Headers:** `Authorization: Bearer <token>`
**Content-Type:** `multipart/form-data`

**Fields:**
- `meta` - JSON string com metadados
- `photos_*` - Arquivos de foto (múltiplos)

**Meta JSON:**
```json
{
  "equipment_id": 1,
  "template_id": 1,
  "patrimonio": "PAT-001",
  "cliente_nome": "Cliente",
  "responsavel": "CAIQUE",
  "answers": [
    {
      "item_id": 1,
      "answer": "OK",
      "obs": "Tudo certo"
    },
    {
      "item_id": 2,
      "answer": "Nível: Normal | Ação: Troca Realizada",
      "obs": "Troca realizada às 10h"
    }
  ]
}
```

---

### GET `/api/checklists`
Lista checklists

**Headers:** `Authorization: Bearer <token>`

**Comportamento:**
- Admin: Retorna todos
- Mecânico: Retorna apenas os próprios

**Response 200:**
```json
[
  {
    "id": 1,
    "equipment_id": 1,
    "template_id": 1,
    "patrimonio": "PAT-001",
    "cliente_nome": "Cliente",
    "responsavel": "CAIQUE",
    "created_at": "2026-04-07 10:00:00",
    "equipment_name": "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
    "equipment_image": "https://..."
  }
]
```

---

### GET `/api/checklists/:id`
Obtém detalhes completos de um checklist

**Headers:** `Authorization: Bearer <token>`

**Response 200:**
```json
{
  "checklist": {
    "id": 1,
    "equipment_name": "MARTELETE...",
    "patrimonio": "PAT-001",
    "responsavel": "CAIQUE",
    "created_at": "2026-04-07 10:00:00"
  },
  "answers": [
    {
      "id": 1,
      "checklist_id": 1,
      "item_id": 1,
      "answer": "OK",
      "obs": "",
      "label": "Verificar o visual geral do equipamento",
      "item_type": "standard",
      "photos": [
        { "filepath": "/uploads/photo-123.jpg" }
      ]
    }
  ]
}
```

---

## 🔧 HISTÓRICO DE MANUTENÇÃO

### GET `/api/admin/maintenance_history`
Lista histórico de manutenções (itens tipo maintenance_oil com troca realizada)

**Headers:** `Authorization: Bearer <token>`
**Permissão:** Apenas `admin`

**Response 200:**
```json
[
  {
    "patrimonio": "PAT-001",
    "created_at": "2026-04-07 10:00:00",
    "checklist_id": 1,
    "responsavel": "CAIQUE",
    "equipment_name": "Compactador de Solos",
    "equipment_image": "https://...",
    "item_label": "Verificação de nível de óleo da caixa de engrenagem",
    "answer": "Nível: Normal | Ação: Troca Realizada",
    "obs": "Troca realizada com óleo 20W50"
  }
]
```

---

## 🖼️ ARQUIVOS ESTÁTICOS

### GET `*`
Serve arquivos do frontend (SPA behavior)

**Comportamento:**
- Rotas `/api/*` → 404 JSON
- Rotas `/assets/*` → Arquivos estáticos
- Outras rotas → `index.html`

---

## 📊 Resumo de Permissões

| Rota | Público | Mecânico | Admin |
|------|---------|----------|-------|
| `/api/auth/login` | ✅ | ✅ | ✅ |
| `/api/auth/logout` | ❌ | ✅ | ✅ |
| `/api/auth/verify` | ❌ | ✅ | ✅ |
| `/api/auth/users` | ❌ | ❌ | ✅ |
| `/api/equipments` | ✅ | ✅ | ✅ |
| `/api/admin/equipments/*` | ❌ | ❌ | ✅ |
| `/api/templates_list` | ✅ | ✅ | ✅ |
| `/api/admin/templates/*` | ❌ | ❌ | ✅ |
| `/api/equipments/:id/template` | ✅ | ✅ | ✅ |
| `/api/checklists` | ❌ | ✅* | ✅ |
| `/api/checklists/:id` | ❌ | ✅* | ✅ |
| `/api/admin/maintenance_history` | ❌ | ✅ | ✅ |

*Mecânico vê apenas seus próprios checklists

---
