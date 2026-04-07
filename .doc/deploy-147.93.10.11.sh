#!/bin/bash
# =====================================================
# SCRIPT DE DEPLOY - POP Checklist Linha Leve
# VPS: 147.93.10.11
# Sistema: Ubuntu 22.04 LTS
# =====================================================

set -e

echo "🚀 Iniciando deploy do POP na VPS 147.93.10.11..."

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Variáveis
REPO_URL="https://github.com/nit-a11y/pop-checklist-linha-leve.git"
APP_DIR="/var/www/nordesteloc/pop"
DATA_DIR="/data/pop"
PORT=3238
IP_VPS="147.93.10.11"

# 1. Atualizar sistema
echo -e "${YELLOW}1. Atualizando sistema...${NC}"
apt update && apt upgrade -y

# 2. Instalar Node.js 18
echo -e "${YELLOW}2. Instalando Node.js 18...${NC}"
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
fi
echo -e "${GREEN}✓ Node.js $(node --version) instalado${NC}"

# 3. Instalar PM2
echo -e "${YELLOW}3. Instalando PM2...${NC}"
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
fi
echo -e "${GREEN}✓ PM2 instalado${NC}"

# 4. Instalar Nginx
echo -e "${YELLOW}4. Instalando Nginx...${NC}"
if ! command -v nginx &> /dev/null; then
    apt install -y nginx
fi
echo -e "${GREEN}✓ Nginx instalado${NC}"

# 5. Criar estrutura de pastas
echo -e "${YELLOW}5. Criando estrutura de pastas...${NC}"
mkdir -p $DATA_DIR/uploads
mkdir -p $APP_DIR
echo -e "${GREEN}✓ Pastas criadas${NC}"

# 6. Clonar repositório
echo -e "${YELLOW}6. Clonando repositório...${NC}"
if [ -d "$APP_DIR/.git" ]; then
    echo "Repositório já existe, fazendo pull..."
    cd $APP_DIR && git pull origin main
else
    git clone $REPO_URL $APP_DIR
fi
echo -e "${GREEN}✓ Código atualizado${NC}"

# 7. Instalar dependências
echo -e "${YELLOW}7. Instalando dependências...${NC}"
cd $APP_DIR
npm install --production
echo -e "${GREEN}✓ Dependências instaladas${NC}"

# 8. Configurar ambiente
echo -e "${YELLOW}8. Configurando ambiente...${NC}"
cat > .env.production << EOF
PORT=$PORT
DATA_PATH=$DATA_DIR
EOF

ln -sf .env.production .env
echo -e "${GREEN}✓ Ambiente configurado${NC}"

# 9. Ajustar permissões
echo -e "${YELLOW}9. Ajustando permissões...${NC}"
chmod 755 $DATA_DIR
chmod 755 $DATA_DIR/uploads
chown -R www-data:www-data $DATA_DIR/uploads
echo -e "${GREEN}✓ Permissões ajustadas${NC}"

# 10. Configurar Nginx
echo -e "${YELLOW}10. Configurando Nginx...${NC}"
cat > /etc/nginx/sites-available/pop << 'NGINX_CONFIG'
server {
    listen 80;
    server_name pop.nordesteloc.com.br;

    access_log /var/log/nginx/pop-access.log;
    error_log /var/log/nginx/pop-error.log;

    location / {
        proxy_pass http://127.0.0.1:3238;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    client_max_body_size 50M;
}
NGINX_CONFIG

# Ativar site
if [ ! -L "/etc/nginx/sites-enabled/pop" ]; then
    ln -s /etc/nginx/sites-available/pop /etc/nginx/sites-enabled/
fi

# Remover default se existir
if [ -L "/etc/nginx/sites-enabled/default" ]; then
    rm /etc/nginx/sites-enabled/default
fi

nginx -t && systemctl restart nginx
echo -e "${GREEN}✓ Nginx configurado${NC}"

# 11. Iniciar com PM2
echo -e "${YELLOW}11. Iniciando aplicação...${NC}"
cd $APP_DIR
pm2 stop pop 2>/dev/null || true
pm2 delete pop 2>/dev/null || true
pm2 start backend/server.js --name pop -- --port $PORT
pm2 save
pm2 startup systemd -u root --hp /root

echo -e "${GREEN}✓ Aplicação iniciada na porta $PORT${NC}"

# 12. Status final
echo ""
echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}🎉 DEPLOY CONCLUÍDO!${NC}"
echo -e "${GREEN}=================================================${NC}"
echo ""
echo "📊 Status:"
pm2 status
echo ""
echo "🌐 Acesso: http://$IP_VPS"
echo "🌐 DNS: http://pop.nordesteloc.com.br (após configurar DNS)"
echo ""
echo "📋 Próximo passo: Configurar DNS no Registro.br"
echo "   Tipo A: pop → $IP_VPS"
echo ""
echo "🔒 Depois configure SSL: certbot --nginx -d pop.nordesteloc.com.br"
echo ""
