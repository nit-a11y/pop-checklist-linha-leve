# Guia de Deploy - Pop Nordeste Locações (VPS)

---

## 📋 Pré-requisitos

### 1. Acesso à VPS
- IP do servidor
- Usuário SSH (root ou sudo)
- Senha ou chave SSH

### 2. Software necessário na VPS
```bash
# Conectar via SSH
ssh root@SEU_IP_VPS

# Atualizar sistema
apt update && apt upgrade -y

# Instalar Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Instalar PM2 (gerenciador de processos)
npm install -g pm2

# Instalar Git (opcional)
apt install -y git
```

---

## 🚀 Passo a Passo do Deploy

### PASSO 1: Enviar arquivos para VPS

**Opção A - Via SCP (do seu computador Windows):**
```powershell
# Compactar o projeto primeiro
Compress-Archive -Path "C:\Users\NL - NIT\Desktop\Ecossitema\pop\*" -DestinationPath "pop.zip"

# Enviar para VPS
scp pop.zip root@SEU_IP_VPS:/root/
```

**Opção B - Via Git:**
```bash
# Na VPS
git clone SEU_REPOSITORIO_GIT /opt/pop
cd /opt/pop
```

**Opção C - Via SFTP (FileZilla):**
- Host: SEU_IP_VPS
- Usuário: root
- Senha: sua_senha
- Porta: 22
- Arrastar pasta `pop` para `/opt/`

---

### PASSO 2: Descompactar e configurar (na VPS)

```bash
# Conectar na VPS
ssh root@SEU_IP_VPS

# Criar diretório do projeto
mkdir -p /opt/pop
cd /opt/pop

# Se usou SCP, descompactar:
apt install -y unzip
unzip /root/pop.zip -d /opt/pop/

# Instalar dependências
cd /opt/pop
npm install

# Criar arquivo de ambiente
nano .env
```

**Conteúdo do arquivo `.env`:**
```env
# Servidor
PORT=3238
NODE_ENV=production

# JWT
JWT_SECRET=seu_segredo_aqui_muito_seguro_2024

# Caminhos (importante para VPS)
DATA_PATH=/data/pop
FRONTEND_PATH=/opt/pop/frontend

# Opcional: configurações de email, etc.
```

---

### PASSO 3: Criar estrutura de dados

```bash
# Criar diretórios necessários
mkdir -p /data/pop
mkdir -p /data/pop/uploads

# Dar permissões
chmod -R 755 /data/pop
chmod -R 755 /opt/pop

# O banco será criado automaticamente ao iniciar o servidor
```

---

### PASSO 4: Testar servidor manualmente

```bash
cd /opt/pop
node backend/server.js
```

**Verificar no console:**
```
🔧 Inicializando banco de dados...
✅ Tabela users verificada/criada
✅ X usuários já existem no banco.
🚀 Banco de dados pronto!
Servidor rodando em http://localhost:3238
```

**Testar em outro terminal:**
```bash
curl http://localhost:3238/api/auth/login -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"1234"}'
```

Se funcionar → **Ctrl+C** para parar o servidor

---

### PASSO 5: Configurar PM2 (produção)

```bash
cd /opt/pop

# Iniciar com PM2
pm2 start backend/server.js --name "pop-nordeste" -- --port=3238

# Salvar configuração
pm2 save
pm2 startup systemd

# Ver status
pm2 status
pm2 logs pop-nordeste
```

---

### PASSO 6: Configurar Nginx (reverse proxy)

```bash
apt install -y nginx

# Criar configuração
nano /etc/nginx/sites-available/pop
```

**Conteúdo:**
```nginx
server {
    listen 80;
    server_name SEU_IP_VPS;

    location / {
        proxy_pass http://localhost:3238;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Ativar:**
```bash
ln -s /etc/nginx/sites-available/pop /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

---

### PASSO 7: Configurar Firewall

```bash
# Liberar portas necessárias
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS (se usar SSL)
ufw enable
```

---

### PASSO 8: SSL/HTTPS (Let's Encrypt - Opcional)

```bash
apt install -y certbot python3-certbot-nginx

# Gerar certificado
certbot --nginx -d seu-dominio.com

# Renovação automática já configurada
```

---

## 🔧 Comandos úteis para manutenção

### Ver logs
```bash
pm2 logs pop-nordeste
pm2 logs pop-nordeste --lines 100
```

### Reiniciar servidor
```bash
pm2 restart pop-nordeste
```

### Parar/Iniciar
```bash
pm2 stop pop-nordeste
pm2 start pop-nordeste
```

### Ver status
```bash
pm2 status
pm2 monit
```

### Atualizar código (novo deploy)
```bash
cd /opt/pop
git pull  # ou enviar novos arquivos
npm install  # se houver novas dependências
pm2 restart pop-nordeste
```

---

## ⚠️ Checklist final

- [ ] Servidor Node rodando (pm2 status = online)
- [ ] Banco criado automaticamente
- [ ] Usuários padrão criados (senha: 1234)
- [ ] Nginx configurado e rodando
- [ ] Firewall configurado
- [ ] Acessível via http://SEU_IP_VPS

---

## 🆘 Troubleshooting

### Erro: "Cannot find module"
```bash
cd /opt/pop
npm install
```

### Erro: "Permission denied"
```bash
chmod -R 755 /opt/pop
chmod -R 755 /data/pop
```

### Erro: "Port already in use"
```bash
# Ver o que está usando a porta
lsof -i :3238
# Matar processo se necessário
kill -9 PID
```

### Banco corrompido
```bash
# Parar servidor
pm2 stop pop-nordeste

# Remover banco (⚠️ cuidado - perde dados)
rm /data/pop/database.sqlite

# Reiniciar - banco será recriado
pm2 start pop-nordeste
```

---

## 📞 Comandos rápidos (copiar e colar)

```bash
# Instalação completa em uma linha (na VPS)
apt update && apt install -y nodejs npm nginx unzip && npm install -g pm2

# Deploy rápido
mkdir -p /opt/pop && cd /opt/pop && unzip pop.zip && npm install && pm2 start backend/server.js --name "pop-nordeste"
```

---

## 📝 Resumo dos arquivos importantes

| Arquivo | Descrição |
|---------|-----------|
| `/opt/pop/` | Pasta raiz do projeto |
| `/opt/pop/.env` | Configurações de ambiente |
| `/data/pop/` | Dados do banco e uploads |
| `/data/pop/database.sqlite` | Banco de dados SQLite |
| `/var/log/nginx/` | Logs do Nginx |
| `pm2 logs` | Logs da aplicação |

---

**Pronto!** Sua aplicação deve estar acessível em:
- **HTTP:** http://SEU_IP_VPS
- **Local:** http://localhost:3238 (se acessar diretamente da VPS)
