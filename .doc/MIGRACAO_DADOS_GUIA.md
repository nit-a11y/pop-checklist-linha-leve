# 🔄 MIGRAÇÃO DE DADOS - Guia Completo

> **Arquivo:** `.doc/migrate-to-vps.sh` (criado automaticamente)
> **Data:** 07/04/2026

---

## 📊 Resumo da Situação Atual

### ✅ O que JÁ FUNCIONA

1. **Banco de dados separado do código**
   - Local: `backend/database/database.sqlite`
   - VPS: `/data/pop/database.sqlite`

2. **Pastas de upload separadas**
   - Local: `frontend/assets/uploads/`
   - VPS: `/data/pop/uploads/`

3. **Script de deploy automático**
   - Arquivo: `.doc/deploy-vps.sh`
   - Instala Node.js, PM2, clona código, configura ambiente

### ❌ O que FALTA (Problema)

**O sistema NÃO migra dados automaticamente.**

Se você rodar o deploy agora:
- A VPS vai criar um **banco de dados VAZIO**
- Todas as inspeções, usuários e equipamentos serão **perdidos**
- As **180 MB de fotos** não vão aparecer no sistema

---

## 🎯 Fluxo Completo de Deploy com Migração

### PASSO 1: Preparação (Agora - Local)

```bash
# 1. Commit das alterações no Git
git add .
git commit -m "docs: add migration script for VPS"
git push origin main

# 2. Verificar dados locais
ls -lh backend/database/database.sqlite
du -sh frontend/assets/uploads/
```

### PASSO 2: VPS - Primeiro Acesso

```bash
# Conectar na VPS
ssh root@IP_DA_VPS

# Atualizar sistema
apt update && apt upgrade -y

# Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Instalar PM2
npm install -g pm2
```

### PASSO 3: Migração dos Dados (⚠️ CRÍTICO)

**NO SEU PC (local), execute:**

```bash
# Navegar até a pasta do projeto
cd c:\Users\NL - NIT\Desktop\Ecossitema\pop

# Executar script de migração
.doc\migrate-to-vps.sh root@IP_DA_VPS
```

**O que o script faz:**
1. ✅ Verifica se o banco local existe
2. ✅ Cria pasta `/data/pop` na VPS
3. ✅ Envia `database.sqlite` (380 KB)
4. ✅ Envia todas as fotos (180 MB)
5. ✅ Ajusta permissões

### PASSO 4: Deploy do Código (Após Migração)

**NA VPS, execute:**

```bash
# Baixar script de deploy
curl -O https://raw.githubusercontent.com/nit-a11y/pop-checklist-linha-leve/main/.doc/deploy-vps.sh
chmod +x deploy-vps.sh

# Executar deploy
./deploy-vps.sh
```

**O que o deploy faz:**
1. Clona código do GitHub para `/var/www/nordesteloc/pop`
2. Instala dependências (`npm install`)
3. Configura `.env.production` com `DATA_PATH=/data/pop`
4. Inicia com PM2 na porta 3238

### PASSO 5: Como o Sistema Detecta o Banco

Veja a lógica no `@c:
Usersackslash NITackslash Desktopackslash Ecossitemaackslash popackslash backendackslash server.js:18-26`:

```javascript
if (DATA_PATH) {
    dbPath = path.join(DATA_PATH, 'database.sqlite');  // /data/pop/database.sqlite
    // Se o banco foi migrado, ele usa o existente
    // Se não existe, cria um novo (vazio)
}
```

**Resultado:** Como você migrou o banco ANTES do deploy, o sistema vai:
- ✅ Encontrar `/data/pop/database.sqlite` existente
- ✅ Usar TODOS os dados (usuários, checklists, equipamentos)
- ✅ Carregar as fotos corretamente

---

## 🧪 Verificação Pós-Deploy

### Testar na VPS:

```bash
# Verificar se banco está no lugar correto
ls -lh /data/pop/
# Saída esperada:
# -rw-r--r-- 1 root root 381K database.sqlite
# drwxr-xr-x 2 root root 4.0K uploads/

# Verificar logs da aplicação
pm2 logs pop

# Deve mostrar:
# "✅ Tabela users verificada/criada"
# "✅ 9 usuários já existem no banco."  ← Dados migrados!
```

### Testar no Navegador:

1. Acesse: `http://IP_DA_VPS:3238`
2. Faça login com usuário existente (ex: `caique` / `1234`)
3. Verifique se os checklists antigos aparecem
4. Verifique se as fotos carregam

---

## 📁 Estrutura Final na VPS

```
📁 /data/                          ← Dados persistentes (backup necessário)
├── 📁 pop/
│   ├── 📄 database.sqlite         ← Banco migrado (380 KB)
│   └── 📁 uploads/                ← Fotos migradas (180 MB)
│       ├── foto1.jpg
│       ├── foto2.jpg
│       └── ...
│
📁 /var/www/nordesteloc/          ← Código (pode ser recriado)
└── 📁 pop/
    ├── 📁 backend/
    │   ├── 📄 server.js
    │   └── 📁 database/
    ├── 📁 frontend/
    └── 📄 package.json
```

---

## ⚠️ Checklist de Backup (Antes de Começar)

- [ ] Copiar `backend/database/database.sqlite` para backup
- [ ] Copiar `frontend/assets/uploads/` para backup
- [ ] Verificar tamanho dos arquivos
- [ ] Ter acesso SSH à VPS funcionando

---

## 🆘 Se Algo Der Errado

### Problema: "Banco está vazio na VPS"
**Causa:** Rodou deploy antes da migração
**Solução:**
```bash
# Na VPS, parar a aplicação
pm2 stop pop

# No PC local, executar migração
.doc\migrate-to-vps.sh root@IP_DA_VPS

# Na VPS, reiniciar
pm2 restart pop
```

### Problema: "Fotos não aparecem"
**Causa:** Uploads não foram migrados ou permissões erradas
**Solução:**
```bash
# Na VPS, verificar permissões
chmod 755 /data/pop/uploads
chmod 644 /data/pop/uploads/*

# Verificar se arquivos existem
ls -la /data/pop/uploads/
```

---

## ✅ Resumo Visual

```
┌─────────────────┐         ┌─────────────────┐
│   SEU PC        │         │   VPS HOSTINGER │
│                 │         │                 │
│  ┌───────────┐  │  SSH/SCP│  ┌───────────┐  │
│  │ database  │ ─┼────────→│  │ database  │  │
│  │ .sqlite   │  │ Migração│  │ .sqlite   │  │
│  └───────────┘  │  DADOS  │  └───────────┘  │
│                 │         │       ↑         │
│  ┌───────────┐  │         │  ┌───────────┐  │
│  │ uploads/  │ ─┼────────→│  │ uploads/  │  │
│  │ (180 MB)  │  │         │  │ (180 MB)  │  │
│  └───────────┘  │         │  └───────────┘  │
│                 │         │       ↑         │
│  ┌───────────┐  │  Git    │  ┌───────────┐  │
│  │ Código    │ ─┼─Push───→│  │ Código    │  │
│  │ (GitHub)  │  │  Clone  │  │ (/var/www)│  │
│  └───────────┘  │         │  └───────────┘  │
└─────────────────┘         └─────────────────┘
```

---

> **Próximo passo:** Execute o `migrate-to-vps.sh` ANTES de rodar o deploy na VPS.
