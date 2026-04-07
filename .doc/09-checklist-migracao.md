# ✅ Checklist Detalhado para Migração VPS

## 📋 PREPARAÇÃO LOCAL

### 1. Git e GitHub

```bash
# Verificar se git está instalado
git --version

# Configurar usuário (primeira vez)
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"

# Inicializar repositório
cd c:\Users\NL - NIT\Desktop\Ecossitema\pop
git init

# Criar .gitignore
echo "node_modules/
.env
.env.local
.env.production
backend/database/database.sqlite
backend/database/*.sqlite
frontend/assets/uploads/" > .gitignore

# Adicionar arquivos
git add .

# Commit inicial
git commit -m "Initial commit: POP Sistema de Checklist de Manutenção"

# Conectar ao GitHub (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/pop-manutencao.git
git branch -M main
git push -u origin main
```

---

## 🖥️ CONFIGURAÇÃO VPS

### 2. Acesso Inicial

```bash
# Conectar via SSH (substitua IP_DA_VPS)
ssh root@IP_DA_VPS

# Atualizar sistema
apt update && apt upgrade -y

# Instalar utilitários
apt install -y curl wget nano htop
```

---

### 3. Node.js

```bash
# Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verificar
node --version   # v18.x.x
npm --version    # 9.x.x
```

---

### 4. PM2 (Gerenciador de Processos)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Configurar PM2 para iniciar no boot
pm2 startup systemd
```

---

### 5. Estrutura de Dados

```bash
# Criar estrutura de pastas
mkdir -p /data/pop/uploads
mkdir -p /var/www/nordesteloc/pop

# Definir permissões
chmod 755 /data
chmod 755 /data/pop
chmod 755 /data/pop/uploads
```

---

### 6. Copiar Fotos Existentes

```bash
# Se tiver as fotos localmente, copiar via SCP (do seu PC)
scp -r "c:\Users\NL - NIT\Desktop\Ecossitema\pop\frontend\assets\uploads\*" root@IP_DA_VPS:/data/pop/uploads/

# Ou usar rsync se disponível
rsync -avz /caminho/local/uploads/ root@IP_DA_VPS:/data/pop/uploads/
```

---

### 7. Clonar e Instalar Projeto

```bash
# Ir para pasta do projeto
cd /var/www/nordesteloc/pop

# Clonar do GitHub
git clone https://github.com/SEU_USUARIO/pop-manutencao.git .

# Instalar dependências
npm install

# Criar .env.production
cat > .env.production << EOF
PORT=3238
DATA_PATH=/data/pop
EOF

# Linkar .env para produção
ln -sf .env.production .env
```

---

### 8. Inicializar Banco (se necessário)

```bash
# Se quiser iniciar com banco vazio
npm run init-db

# Se quiser popular com templates de exemplo
npm run populate-db

# Se tiver backup do banco, copiar
scp backend/database/database.sqlite root@IP_DA_VPS:/data/pop/
```

---

### 9. Iniciar com PM2

```bash
# Iniciar aplicação
pm2 start backend/server.js --name pop -- --port 3238

# Salvar configuração
pm2 save

# Configurar para iniciar no boot
pm2 startup
```

**Comandos úteis do PM2:**
```bash
pm2 status          # Ver status
pm2 logs pop        # Ver logs
pm2 restart pop     # Reiniciar
pm2 stop pop        # Parar
pm2 delete pop      # Remover
```

---

## 🌐 CONFIGURAÇÃO DNS

### 10. Registro.br

Acesse: https://registro.br

| Tipo | Nome | Valor | TTL |
|------|------|-------|-----|
| A | pop | IP_DA_VPS | 3600 |

**⚠️ NÃO alterar registros @ e www (site principal)**

---

### 11. Verificar Propagação

```bash
# Ou use: https://www.whatsmydns.net
nslookup pop.nordesteloc.com.br
dig pop.nordesteloc.com.br
```

---

## 🛠️ NGINX

### 12. Instalação

```bash
apt install -y nginx
```

---

### 13. Configuração POP

```bash
nano /etc/nginx/sites-available/pop
```

**Conteúdo:**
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
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

### 14. Ativar Configuração

```bash
# Criar link simbólico
ln -s /etc/nginx/sites-available/pop /etc/nginx/sites-enabled/

# Remover default (opcional)
rm /etc/nginx/sites-enabled/default

# Testar configuração
nginx -t

# Reiniciar
systemctl restart nginx
```

---

## 🔒 SSL/HTTPS

### 15. Certbot

```bash
# Instalar
apt install -y certbot python3-certbot-nginx

# Gerar certificado
certbot --nginx -d pop.nordesteloc.com.br

# Seguir prompts:
# - Digitar email
# - Aceitar termos
# - Yes/No para newsletter
# - Selecionar redirect HTTP→HTTPS (recomendado)
```

---

### 16. Renovação Automática

```bash
# Testar renovação
certbot renew --dry-run

# Cron job já configurado automaticamente
```

---

## ✅ TESTES

### 17. Validação Completa

| # | Teste | Comando/URL |
|---|-------|-------------|
| 1 | HTTP funciona | http://pop.nordesteloc.com.br |
| 2 | HTTPS funciona | https://pop.nordesteloc.com.br |
| 3 | Cadeado verde | Verificar no navegador |
| 4 | Login funciona | Testar credenciais |
| 5 | Dashboard carrega | Ver equipamentos |
| 6 | Checklist funciona | Criar checklist teste |
| 7 | Fotos carregam | Verificar uploads existentes |
| 8 | Upload funciona | Enviar nova foto |
| 9 | Banco persiste | Reiniciar e verificar dados |
| 10 | PM2 reinicia | `pm2 restart pop` e testar |

---

## 🔧 COMANDOS ÚTEIS VPS

### Logs
```bash
# Logs da aplicação
pm2 logs pop

# Logs do Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Logs do sistema
journalctl -u nginx -f
```

---

### Backup
```bash
# Backup banco
sqlite3 /data/pop/database.sqlite ".backup '/data/pop/backup_$(date +%Y%m%d).sqlite'"

# Backup fotos
tar -czf /data/pop/uploads_$(date +%Y%m%d).tar.gz /data/pop/uploads/
```

---

### Atualização
```bash
# Atualizar código
cd /var/www/nordesteloc/pop
git pull origin main
npm install
pm2 restart pop
```

---

## 🚨 SOLUÇÃO DE PROBLEMAS

### Porta em uso
```bash
# Verificar processo na porta 3238
lsof -i :3238

# Matar processo se necessário
kill -9 <PID>
```

---

### Permissões
```bash
# Corrigir permissões de uploads
chown -R www-data:www-data /data/pop/uploads
chmod -R 755 /data/pop/uploads
```

---

### Banco travado
```bash
# Verificar locks
lsof | grep database.sqlite

# Se necessário, reiniciar aplicação
pm2 restart pop
```

---

## 📁 Estrutura Final na VPS

```
📁 /data/pop/                          # Dados persistentes
├── 📄 database.sqlite                 # Banco SQLite
├── 📁 uploads/                        # Fotos
│   ├── fieldname-1234567890.jpg
│   └── ...
└── 📄 backup_20260407.sqlite          # Backups

📁 /var/www/nordesteloc/pop/          # Código
├── 📁 backend/
├── 📁 frontend/
├── 📁 node_modules/
├── 📄 package.json
├── 📄 .env.production
└── ...

📁 /etc/nginx/sites-available/        # Config Nginx
└── 📄 pop
```

---

*Checklist criado em: 07/04/2026*
