# 🚀 Análise do Plano de Execução - Pendências para Produção

## 📋 Síntese do Plano de Migração

**Documento:** `PLANO_EXECUCAO_COMPLETO_PARA_MIGRAR_HOSTINGER.md`  
**Data:** 06/04/2026  
**Responsável:** NIT - Caíque  
**Status:** ⭐ FASE 1 - Preparação

---

## 🗓️ Fases do Plano

| Fase | Descrição | Status | Prazo Estimado |
|------|-----------|--------|----------------|
| 1 | Preparação (Git/GitHub) | ⭐ ATUAL | 2-3 dias |
| 2 | Contratação VPS | ⬜ Pendente | 1-2 dias |
| 3 | Configuração DNS | ⬜ Pendente | 30 min |
| 4 | Deploy POP | ⬜ Pendente | 2-3 horas |
| 5 | Configuração Nginx | ⬜ Pendente | 1 hora |
| 6 | SSL/HTTPS | ⬜ Pendente | 30 min |
| 7 | Validação | ⬜ Pendente | 1-2 horas |
| 8 | Expansão outros sistemas | ⬜ Pendente | 1-2 semanas |
| 9 | Migração Site WordPress | ⬜ Pendente | 3-5 dias |

---

## ✅ O que JÁ ESTÁ PRONTO no Código

### ✅ Arquitetura de Paths para VPS
- [x] Suporte a `DATA_PATH` via variável de ambiente
- [x] Banco SQLite pode ser configurado para `/data/pop/`
- [x] Uploads de fotos podem ser configurados para `/data/pop/uploads/`
- [x] Fallback automático para paths locais

### ✅ Autenticação JWT
- [x] Login/logout funcionando
- [x] Middleware de autenticação
- [x] Verificação de token
- [x] Controle por roles (admin/mechanic)

### ✅ APIs REST
- [x] CRUD de equipamentos
- [x] CRUD de templates
- [x] CRUD de checklists
- [x] Histórico de manutenção
- [x] Upload de fotos (Multer)

### ✅ Frontend
- [x] Login funcionando
- [x] Dashboard com grid
- [x] Formulário de checklist
- [x] Painel administrativo
- [x] Filtros e busca
- [x] Impressão de checklists

### ✅ Banco de Dados
- [x] Schema completo
- [x] Seed de dados (17 templates)
- [x] Usuários padrão
- [x] Migrações automáticas

---

## ⚠️ O que FALTA para Produção

### 🔴 CRÍTICO - Fase 1: Preparação

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 1.1 | Criar conta no GitHub | 🔴 Alta | ⬜ Pendente |
| 1.2 | Inicializar repositório Git local | 🔴 Alta | ⬜ Pendente |
| 1.3 | Criar .gitignore adequado | 🔴 Alta | ⬜ Pendente |
| 1.4 | Commit inicial do código | 🔴 Alta | ⬜ Pendente |
| 1.5 | Push para GitHub | 🔴 Alta | ⬜ Pendente |
| 1.6 | Testar clone em pasta limpa | 🟡 Média | ⬜ Pendente |

**Arquivos para ignorar no Git:**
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

### 🔴 CRÍTICO - Fase 2: VPS

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 2.1 | Contratar VPS KVM2 Hostinger | 🔴 Alta | ⬜ Pendente |
| 2.2 | Escolher Ubuntu 22.04 LTS | 🔴 Alta | ⬜ Pendente |
| 2.3 | Anotar IP da VPS | 🔴 Alta | ⬜ Pendente |
| 2.4 | Acessar via SSH | 🔴 Alta | ⬜ Pendente |
| 2.5 | Atualizar sistema | 🔴 Alta | ⬜ Pendente |
| 2.6 | Instalar Node.js 18+ | 🔴 Alta | ⬜ Pendente |
| 2.7 | Instalar PM2 ou Coolify | 🟡 Média | ⬜ Pendente |

---

### 🔴 CRÍTICO - Fase 3: DNS

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 3.1 | Acessar Registro.br | 🔴 Alta | ⬜ Pendente |
| 3.2 | Adicionar registro A: pop → IP_VPS | 🔴 Alta | ⬜ Pendente |
| 3.3 | Aguardar propagação | 🔴 Alta | ⬜ Pendente |

---

### 🔴 CRÍTICO - Fase 4: Deploy

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 4.1 | Criar estrutura /data/pop/uploads na VPS | 🔴 Alta | ⬜ Pendente |
| 4.2 | Copiar fotos atuais (180 MB) para VPS | 🔴 Alta | ⬜ Pendente |
| 4.3 | Clonar código do GitHub | 🔴 Alta | ⬜ Pendente |
| 4.4 | npm install | 🔴 Alta | ⬜ Pendente |
| 4.5 | Configurar .env.production | 🔴 Alta | ⬜ Pendente |
| 4.6 | Copiar banco atual (se necessário) | 🟡 Média | ⬜ Pendente |
| 4.7 | Iniciar com PM2 na porta 3238 | 🔴 Alta | ⬜ Pendente |

---

### 🟡 IMPORTANTE - Fase 5: Nginx

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 5.1 | Instalar Nginx | 🟡 Média | ⬜ Pendente |
| 5.2 | Configurar proxy para pop.nordesteloc.com.br | 🟡 Média | ⬜ Pendente |
| 5.3 | Testar configuração | 🟡 Média | ⬜ Pendente |

---

### 🟡 IMPORTANTE - Fase 6: SSL

| # | Ação | Prioridade | Status |
|---|------|------------|--------|
| 6.1 | Instalar Certbot | 🟡 Média | ⬜ Pendente |
| 6.2 | Gerar certificado SSL | 🟡 Média | ⬜ Pendente |
| 6.3 | Configurar redirecionamento HTTP→HTTPS | 🟡 Média | ⬜ Pendente |

---

### 🟢 DESEJÁVEL - Melhorias

| # | Melhoria | Prioridade | Status |
|---|----------|------------|--------|
| - | Comprimir imagens no upload | 🟢 Baixa | ⬜ Pendente |
| - | Backup automático do banco | 🟢 Baixa | ⬜ Pendente |
| - | Log de erros em arquivo | 🟢 Baixa | ⬜ Pendente |
| - | Rate limiting nas APIs | 🟢 Baixa | ⬜ Pendente |
| - | Hash das senhas dos usuários seed | 🟢 Baixa | ⬜ Pendente |

---

## 🎯 Próximos Passos Imediatos

### HOJE (Prioridade Máxima)

1. **Criar conta no GitHub** (se não tiver)
   - Acessar: https://github.com
   - Criar conta pessoal

2. **Preparar repositório local**
   ```bash
   cd c:\Users\NL - NIT\Desktop\Ecossitema\pop
   git init
   ```

3. **Criar .gitignore**
   ```bash
   echo "node_modules/
   .env
   .env.local
   .env.production
   backend/database/database.sqlite
   backend/database/*.sqlite
   frontend/assets/uploads/" > .gitignore
   ```

4. **Primeiro commit**
   ```bash
   git add .
   git commit -m "Initial commit: POP Sistema de Checklist"
   ```

5. **Conectar ao GitHub**
   ```bash
   git remote add origin https://github.com/SEU_USUARIO/pop-manutencao.git
   git branch -M main
   git push -u origin main
   ```

### AMANHÃ

6. **Contratar VPS Hostinger**
   - Plano: VPS KVM2
   - SO: Ubuntu 22.04 LTS
   - Anotar IP

7. **Configurar DNS no Registro.br**
   - Tipo A: pop → IP_DA_VPS

---

## 💰 Custos

| Item | Valor Mensal |
|------|-------------|
| VPS KVM2 Hostinger | R$ 60,00 |
| Manutenção E-deas | R$ 175,00 |
| **TOTAL** | **R$ 235,00/mês** |

**Investimento anual:** ~R$ 2.820,00

---

## 📞 Contatos

| Pessoa | Função | Contato |
|--------|--------|---------|
| Vinicius | Dev E-deas (ex) | WhatsApp - Dúvidas VPS |
| Kelsen | E-deas | WhatsApp - Migração site |

---

## 📚 Recursos Úteis

- **Hostinger VPS:** https://www.hostinger.com.br/servidor-vps
- **Registro.br:** https://registro.br
- **WhatsMyDNS:** https://www.whatsmydns.net
- **GitHub:** https://github.com

---

*Análise gerada em: 07/04/2026*
