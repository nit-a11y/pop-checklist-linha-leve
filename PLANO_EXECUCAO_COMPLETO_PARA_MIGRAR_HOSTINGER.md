# 🚀 Plano de Migração Completo - Nordeste Locações

> **Documento consolidado** contendo custos, alinhamentos técnicos e roteiro de execução.
> 
> **Data de criação:** 06/04/2026  
> **Responsável:** NIT - Caíque  
> **Status:** Em planejamento

---

## 💰 1. CUSTOS E INVESTIMENTOS

### 1.1 Infraestrutura (VPS Hostinger)

| Item | Valor | Observação |
|------|-------|------------|
| **VPS KVM2 (Teste)** | ~R$ 70,00 | 1º mês para validação |
| **VPS KVM2 (Produção)** | ~R$ 60,00/mês | Plano definitivo |
| **Total anual VPS** | ~R$ 720,00 | Estimativa |

**Especificações VPS KVM2:**
- Sistema Operacional: Ubuntu 22.04 LTS
- Acesso Root: ✅ Sim (controle total)
- Suporte Node.js: ✅ Sim (via painel ou manual)
- Suporte WordPress: ✅ Sim (mesma VPS)
- Múltiplos projetos: ✅ Sim

---

### 1.2 Manutenção Site (E-deas)

| Item | Valor | Observação |
|------|-------|------------|
| **Manutenção mensal** | R$ 175,00/mês | Confirmado por Kelsen |
| **Escopo:** | Manutenção do site institucional apenas | Hospedagem sai |
| **Migração:** | Incluída (E-deas faz) | Quando VPS estiver pronta |

**Responsabilidades pós-migração:**
- ✅ E-deas: Manutenção do site WordPress
- ❌ E-deas: Hospedagem (você assume)
- ✅ Você: VPS, sistemas Node.js, infraestrutura

---

### 1.3 Custo Total Mensal

```
VPS Hostinger:          R$  60,00
Manutenção E-deas:      R$ 175,00
─────────────────────────────────
TOTAL:                  R$ 235,00/mês
```

**Investimento anual estimado:** ~R$ 2.820,00

---

## 🗣️ 2. ALINHAMENTOS REALIZADOS

### 2.1 Com Vinicius (Ex-dev E-deas)

**Data:** 02/04/2026 e 06/04/2026  
**Contato:** WhatsApp

| Pergunta | Resposta |
|----------|----------|
| VPS roda WordPress + Node.js juntos? | ✅ **Sim**, roda tranquilo na KVM2 |
| Painel da Hostinger ajuda? | ✅ **Sim**, tem painel para aplicações |
| SQLite funciona bem? | ✅ **Sim**, sem problemas |
| Framework Node.js usado? | Express (padrão) |
| Acesso root? | ✅ **Sim**, configura do jeito que quiser |
| Performance com múltiplos sistemas? | ✅ **"Roda de boa"** |

**Recomendação do Vinicius:**
> "A VPS da hostinger existe um painel para gerenciar tipos de aplicações. Exemplo, um para wordpress e outra para sistemas node.js. Tudo é possível pela infra da hostinger."

---

### 2.2 Com Kelsen (E-deas)

**Data:** 06/04/2026  
**Contato:** WhatsApp

| Pergunta | Resposta |
|----------|----------|
| O que temos hoje na Hostinger? | VPS KVM2 (deles) |
| Responsabilidade E-deas? | Apenas o **site institucional** |
| Migração do site? | E-deas **faz para vocês** |
| O que precisa para migração? | Criar usuário na VPS quando estiver pronta |
| Valor após migração? | **R$ 175,00/mês** (manutenção apenas) |
| Ambiente de testes? | Sugeriu criar na VPS própria de vocês |
| Posso colocar vários domínios/subdomínios? | ✅ **Sim** |

**Recomendação do Kelsen:**
> "Criando essa VPS própria vocês podem colocar vários domínio e subdomínios lá."

---

## 🏗️ 3. ARQUITETURA DEFINIDA

### 3.1 Estratégia de URLs (Subdomínios Separados - Recomendado)

| Sistema | URL Final | Porta Interna |
|---------|-----------|---------------|
| Site Institucional | `nordesteloc.com.br` | (WordPress) |
| PRD | `prd.nordesteloc.com.br` | 3234 |
| RH+ | `rh.nordesteloc.com.br` | 3235 |
| MANUEXT | `manuext.nordesteloc.com.br` | 3236 |
| Matriz | `matriz.nordesteloc.com.br` | 3237 |
| **POP** | **pop.nordesteloc.com.br** | **3238** |

**Vantagens:**
- ✅ URLs profissionais e limpas
- ✅ Fácil gerenciar por sistema
- ✅ Isolamento entre aplicações
- ✅ SSL individual por sistema

---

### 3.2 Stack Tecnológica Confirmada

| Componente | Tecnologia | Status |
|------------|------------|--------|
| Backend | Node.js 18+ + Express | ✅ Validado |
| Banco de Dados | SQLite 3 | ✅ Validado |
| Frontend | HTML5 + CSS3 + JS Vanilla | ✅ Validado |
| Processamento de Imagens | Multer | ✅ Funciona |
| Autenticação | JWT + Bcrypt | ✅ Funciona |
| Servidor Web | Nginx | Recomendado |
| Gerenciador de Processos | PM2 ou Coolify | À definir |
| SSL/HTTPS | Let's Encrypt (Certbot) | Gratuito |

---

### 3.3 Estrutura de Dados na VPS

```
📁 /var/www/nordesteloc/          ← Código dos sistemas
├── 📁 prd/
├── 📁 rhplus/
├── 📁 manuext/
├── 📁 matriz/
└── 📁 pop/

📁 /data/                          ← Dados persistentes (FORA do código)
├── 📁 prd/
│   └── 📄 database.sqlite
├── 📁 pop/                       ← ⚠️ CRÍTICO - Maior crescimento
│   ├── 📄 database.sqlite
│   └── 📁 uploads/               ← Fotos das inspeções
│       └── 📈 Pode chegar a 1-3 GB em 12 meses
└── ...
```

**⚠️ Ponto Crítico - POP de Manutenção:**
- Hoje: 180 MB em fotos
- Previsão 12 meses: 1-3 GB
- **Ação obrigatória:** Pasta `/data/pop/uploads/` isolada
- **Recomendação:** Implementar compressão de imagens no futuro

---

## 🎯 4. ROTEIRO DE EXECUÇÃO (Passo a Passo)

### FASE 1: Preparação (Sem VPS Ainda)
**Tempo estimado:** 2-3 dias

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 1.1 | Estudar Git/GitHub básico | Caíque | ⬜ Pendente |
| 1.2 | Criar conta no GitHub | Caíque | ⬜ Pendente |
| 1.3 | Subir código do POP no GitHub | Caíque | ⬜ Pendente |
| 1.4 | Modificar POP para usar `/data/pop` | Caíque | ⬜ Pendente |
| 1.5 | Testar POP localmente após modificações | Caíque | ⬜ Pendente |

**Git - Comandos básicos necessários:**
```bash
git init                    # Inicializar repositório
git add .                   # Adicionar arquivos
git commit -m "mensagem"    # Salvar versão
git remote add origin URL   # Conectar ao GitHub
git push origin main        # Enviar código
```

---

### FASE 2: Contratação e Configuração VPS
**Tempo estimado:** 1-2 dias

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 2.1 | Contratar VPS KVM2 na Hostinger | Caíque | ⬜ Pendente |
| 2.2 | Escolher Ubuntu 22.04 LTS | Caíque | ⬜ Pendente |
| 2.3 | Anotar IP da VPS | Caíque | ⬜ Pendente |
| 2.4 | Acessar VPS via SSH/Terminal | Caíque | ⬜ Pendente |
| 2.5 | Atualizar sistema (apt update/upgrade) | Caíque | ⬜ Pendente |
| 2.6 | Instalar Node.js 18+ | Caíque | ⬜ Pendente |
| 2.7 | Instalar PM2 e Coolify | Caíque | ⬜ Pendente |

**Comandos VPS - Preparação:**
```bash
# Acesso SSH
ssh root@IP_DA_VPS

# Atualização
apt update && apt upgrade -y

# Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verificar
node --version  # Deve mostrar v18.x.x
npm --version

# PM2 (opcional se usar Coolify)
npm install -g pm2
```

---

### FASE 3: Configuração DNS (Registro.br)
**Tempo estimado:** 30 min (propagação: 15-30 min)

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 3.1 | Acessar Registro.br | Caíque | ⬜ Pendente |
| 3.2 | Localizar zona DNS de nordesteloc.com.br | Caíque | ⬜ Pendente |
| 3.3 | Adicionar registro A: pop → IP_VPS | Caíque | ⬜ Pendente |
| 3.4 | Aguardar propagação DNS | - | ⬜ Pendente |
| 3.5 | Verificar em whatsmydns.net | Caíque | ⬜ Pendente |

**Configuração DNS:**
| Tipo | Nome | Valor | TTL |
|------|------|-------|-----|
| A | pop | IP_DA_VPS | 3600 |
| A | prd | IP_DA_VPS | 3600 |
| A | rh | IP_DA_VPS | 3600 |
| A | manuext | IP_DA_VPS | 3600 |
| A | matriz | IP_DA_VPS | 3600 |

**⚠️ Importante:** NÃO alterar registros existentes (@ e www) - são do site principal!

---

### FASE 4: Deploy do POP na VPS
**Tempo estimado:** 2-3 horas

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 4.1 | Criar estrutura de pastas na VPS | Caíque | ⬜ Pendente |
| 4.2 | Copiar fotos atuais para `/data/pop/uploads/` | Caíque | ⬜ Pendente |
| 4.3 | Clonar código do POP do GitHub | Caíque | ⬜ Pendente |
| 4.4 | Instalar dependências (npm install) | Caíque | ⬜ Pendente |
| 4.5 | Configurar banco em `/data/pop/database.sqlite` | Caíque | ⬜ Pendente |
| 4.6 | Iniciar sistema com PM2/Coolify | Caíque | ⬜ Pendente |
| 4.7 | Verificar se está rodando na porta 3238 | Caíque | ⬜ Pendente |

**Comandos VPS - Deploy POP:**
```bash
# Criar estrutura
mkdir -p /data/pop/uploads
mkdir -p /var/www/nordesteloc/pop

# Clonar código (exemplo com GitHub)
cd /var/www/nordesteloc/pop
git clone https://github.com/seu-usuario/pop-manutencao.git .

# Instalar
npm install

# Criar/linkar banco (se tiver backup)
cp /caminho/backup/database.sqlite /data/pop/

# Iniciar com PM2
pm2 start server.js --name pop -- --port 3238
pm2 save
```

---

### FASE 5: Configuração Nginx
**Tempo estimado:** 1 hora

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 5.1 | Instalar Nginx | Caíque | ⬜ Pendente |
| 5.2 | Criar configuração para pop.nordesteloc.com.br | Caíque | ⬜ Pendente |
| 5.3 | Ativar configuração | Caíque | ⬜ Pendente |
| 5.4 | Testar sintaxe (nginx -t) | Caíque | ⬜ Pendente |
| 5.5 | Reiniciar Nginx | Caíque | ⬜ Pendente |
| 5.6 | Testar acesso HTTP | Caíque | ⬜ Pendente |

**Configuração Nginx para POP:**
```nginx
server {
    listen 80;
    server_name pop.nordesteloc.com.br;

    location / {
        proxy_pass http://127.0.0.1:3238;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

### FASE 6: SSL/HTTPS (Certbot)
**Tempo estimado:** 30 min

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 6.1 | Instalar Certbot | Caíque | ⬜ Pendente |
| 6.2 | Gerar certificado para pop.nordesteloc.com.br | Caíque | ⬜ Pendente |
| 6.3 | Configurar redirecionamento automático HTTP→HTTPS | Caíque | ⬜ Pendente |
| 6.4 | Testar cadeado verde no navegador | Caíque | ⬜ Pendente |

**Comandos Certbot:**
```bash
# Instalar
apt install -y certbot python3-certbot-nginx

# Gerar certificado
certbot --nginx -d pop.nordesteloc.com.br

# (Seguir prompts: email, aceitar termos, redirect HTTP→HTTPS)
```

---

### FASE 7: Validação e Testes
**Tempo estimado:** 1-2 horas

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 7.1 | Testar acesso via https://pop.nordesteloc.com.br | Caíque | ⬜ Pendente |
| 7.2 | Verificar se fotos carregam corretamente | Caíque | ⬜ Pendente |
| 7.3 | Testar upload de novas fotos | Caíque | ⬜ Pendente |
| 7.4 | Verificar banco de dados funcionando | Caíque | ⬜ Pendente |
| 7.5 | Testar reinício automático (PM2) | Caíque | ⬜ Pendente |
| 7.6 | Documentar funcionalidades OK | Caíque | ⬜ Pendente |

---

### FASE 8: Expansão para Demais Sistemas
**Tempo estimado:** 1-2 semanas (após POP validado)

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 8.1 | Subir PRD no GitHub | Caíque | ⬜ Pendente |
| 8.2 | Deploy PRD (prd.nordesteloc.com.br) | Caíque | ⬜ Pendente |
| 8.3 | Subir rh+ no GitHub | Caíque | ⬜ Pendente |
| 8.4 | Deploy rh+ (rh.nordesteloc.com.br) | Caíque | ⬜ Pendente |
| 8.5 | Subir MANUEXT no GitHub | Caíque | ⬜ Pendente |
| 8.6 | Deploy MANUEXT (manuext.nordesteloc.com.br) | Caíque | ⬜ Pendente |
| 8.7 | Subir Matriz no GitHub | Caíque | ⬜ Pendente |
| 8.8 | Deploy Matriz (matriz.nordesteloc.com.br) | Caíque | ⬜ Pendente |

---

### FASE 9: Migração do Site (Coordenação com E-deas)
**Tempo estimado:** 3-5 dias (coordenação)

| # | Ação | Responsável | Status |
|---|------|-------------|--------|
| 9.1 | Validar todos os sistemas rodando | Caíque | ⬜ Pendente |
| 9.2 | Criar usuário para E-deas na VPS | Caíque | ⬜ Pendente |
| 9.3 | Enviar credenciais para Kelsen | Caíque | ⬜ Pendente |
| 9.4 | Aguardar migração do site | E-deas | ⬜ Pendente |
| 9.5 | Testar site após migração | Caíque | ⬜ Pendente |
| 9.6 | Confirmar funcionamento de tudo | Ambos | ⬜ Pendente |

**O que E-deas precisa:**
- Usuário com permissões adequadas na VPS
- Acesso SSH ou painel (depende de como eles trabalham)
- Coordenação de horário para migração

---

## ⚠️ 5. RISCOS E CUIDADOS

### Riscos Identificados

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| Perder banco de dados | Baixa | Alto | Backup antes de migrar; usar `/data` fora do container |
| Perder fotos do POP | Baixa | Alto | Copiar para `/data/pop/uploads/` antes do deploy |
| Deploy apagar dados | Média | Alto | Isolar dados em `/data`; testar primeiro em ambiente limpo |
| VPS mal configurada | Baixa | Médio | Seguir passo a passo; validar cada etapa |
| Propagação DNS demorar | Média | Baixo | Aguardar até 24h; usar whatsmydns.net para verificar |
| Falta de conhecimento Git | Média | Médio | Estudar antes; usar GitHub Desktop (interface gráfica) |

---

### Checklist de Segurança

- [ ] Backup completo de todos os sistemas antes de começar
- [ ] Print da tela DNS atual no Registro.br
- [ ] NUNCA deletar registros DNS existentes (@ e www)
- [ ] Sempre testar localmente antes de subir para VPS
- [ ] Verificar permissões de pastas (`/data` precisa de acesso de escrita)
- [ ] Configurar backups automáticos do `/data`
- [ ] Documentar senhas e acessos em local seguro

---

## 📊 6. TAMANHO DOS SISTEMAS (Para Planejamento de VPS)

### Volumetria Atual

| Sistema | Tamanho Total | Banco SQLite | Mídia/Uploads | Crescimento 12m |
|---------|---------------|--------------|---------------|-----------------|
| MANUEXT | 20 MB | 0.95 MB | - | < 50 MB |
| Logística | 20 MB | 0.06 MB | 0.42 MB | < 50 MB |
| NITRA | 750 MB | 0.04 MB | - | Baixo (motor Python) |
| **POP Manutenção** | **190 MB** | **0.36 MB** | **180.58 MB** | **🚀 1-3 GB** |
| PRD | 25 MB | 1.52 MB | 1.73 MB | 100-200 MB |
| rh+ | 90 MB | 9.52 MB | 21.21 MB | 300-500 MB |

**Total hoje:** ~1,1 GB  
**Previsão 12 meses:** 2-4 GB (majoritariamente fotos do POP)

### Recomendação de Monitoramento

- **POP:** Implementar compressão de imagens no upload futuramente
- **rh+:** Mover backups locais para storage externo
- **Geral:** Backup diário dos arquivos `.sqlite` (são pequenos, < 15 MB total)

---

## 🎓 7. ESTUDO - O QUE VOCÊ PRECISA APRENDER

### Git/GitHub (Nível Básico)
- [ ] Criar repositório
- [ ] Adicionar arquivos
- [ ] Fazer commit
- [ ] Conectar ao GitHub
- [ ] Fazer push

**Alternativa:** GitHub Desktop (interface gráfica, sem comandos)

### Linux Básico (VPS)
- [ ] Comandos: cd, ls, mkdir, cp, mv
- [ ] Permissões: chmod, chown
- [ ] Editor nano: abrir, editar, salvar, sair
- [ ] Gerenciador de processos: pm2

### Nginx (Básico)
- [ ] Entender bloco `server`
- [ ] Configurar `proxy_pass`
- [ ] Testar sintaxe: `nginx -t`
- [ ] Reiniciar serviço

---

## ✅ 8. CHECKLIST FINAL - PRIMEIRO SISTEMA (POP)

### Antes de Começar
- [ ] Li e entendi este plano completo
- [ ] Tenho acesso ao Registro.br confirmado
- [ ] Tenho os arquivos do POP localizados
- [ ] Sei onde estão as fotos (180 MB) do POP
- [ ] Criei conta no GitHub

### Fase 1: Preparação
- [ ] Criei repositório no GitHub para o POP
- [ ] Modifiquei o POP para usar `/data/pop`
- [ ] Testei o POP localmente após modificações
- [ ] Subi código no GitHub

### Fase 2: VPS
- [ ] Contratei VPS KVM2 na Hostinger
- [ ] Anotei o IP da VPS
- [ ] Acessei via SSH
- [ ] Atualizei o sistema
- [ ] Instalei Node.js
- [ ] Instalei PM2 ou Coolify

### Fase 3: DNS
- [ ] Configurei pop.nordesteloc.com.br → IP_VPS
- [ ] Aguardei propagação
- [ ] Verifiquei em whatsmydns.net

### Fase 4: Deploy
- [ ] Criei `/data/pop/uploads` na VPS
- [ ] Copiei fotos atuais para lá
- [ ] Clonei código do GitHub
- [ ] Instalei dependências
- [ ] Iniciei sistema (rodando na porta 3238)

### Fase 5: Nginx
- [ ] Instalei Nginx
- [ ] Configurei para pop.nordesteloc.com.br
- [ ] Testei sintaxe
- [ ] Reiniciei Nginx
- [ ] Testei acesso HTTP

### Fase 6: SSL
- [ ] Instalei Certbot
- [ ] Gerei certificado SSL
- [ ] Testei HTTPS (cadeado verde)
- [ ] Verifiquei redirecionamento HTTP→HTTPS

### Fase 7: Validação
- [ ] Sistema acessível publicamente
- [ ] Fotos carregando corretamente
- [ ] Upload de novas fotos funcionando
- [ ] Banco persistindo dados
- [ ] Reinício automático funcionando

---

## 📞 9. CONTATOS E RECURSOS

### Contatos
- **Vinicius (Dev):** WhatsApp - Dúvidas técnicas sobre VPS
- **Kelsen (E-deas):** WhatsApp - Migração do site

### Recursos Úteis
- **Hostinger:** https://www.hostinger.com.br/servidor-vps
- **Registro.br:** https://registro.br
- **WhatsMyDNS:** https://www.whatsmydns.net
- **GitHub:** https://github.com

### Documentação
- **Node.js:** https://nodejs.org/docs/latest-v18.x/api/
- **PM2:** https://pm2.keymetrics.io/docs/usage/quick-start/
- **Nginx:** https://nginx.org/en/docs/
- **Certbot:** https://eff-certbot.readthedocs.io/

---

## 🎯 10. PRÓXIMO PASSO IMEDIATO

**Você está aqui:** ⭐

```
1. ESTUDAR GIT/GITHUB (2-3 dias) ⭐ ← VOCÊ ESTÁ AQUI
2. Preparar código POP
3. Contratar VPS
4. Configurar DNS
5. Fazer deploy
6. Validar funcionamento
```

**Decisões pendentes:**
1. Prefere subdomínios separados (pop.nordesteloc.com.br) ou subdomínio único (sistemas.nordesteloc.com.br/pop/)?
2. Quer usar **Coolify** (interface visual, mais fácil) ou **PM2 manual** (mais controle)?
3. Vai usar **GitHub Desktop** (interface gráfica) ou linha de comando?

**Recomendação:**
- ✅ Subdomínios separados (mais profissional)
- ✅ Coolify (menos comandos, interface amigável)
- ✅ GitHub Desktop (se não quer aprender comandos agora)

---

> **Documento criado por NIT - Caíque**  
> **Data:** 06/04/2026  
> **Versão:** 1.0  
> **Status:** Aguardando início Fase 1

