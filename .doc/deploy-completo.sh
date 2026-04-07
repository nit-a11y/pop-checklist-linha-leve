#!/bin/bash
# =====================================================
# SCRIPT DE DEPLOY COMPLETO - POP Checklist Linha Leve
# VPS: 147.93.10.11
# Sistema: Ubuntu 22.04 LTS
# Data: 07/04/2026
# =====================================================

set -e

echo "🚀 DEPLOY COMPLETO DO POP - Iniciando..."
echo "=========================================="

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Variáveis
REPO_URL="https://github.com/nit-a11y/pop-checklist-linha-leve.git"
APP_DIR="/var/www/nordesteloc/pop"
DATA_DIR="/data/pop"
UPLOADS_DIR="$DATA_DIR/uploads"
PORT=3238

# =====================================================
# 1. PREPARAR SISTEMA
# =====================================================
echo -e "${YELLOW}[1/8] Preparando sistema...${NC}"

# Instalar dependências se não existirem
if ! command -v curl &> /dev/null; then
    apt update
    apt install -y curl
fi

if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}Instalando Node.js 18...${NC}"
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
fi

if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}Instalando PM2...${NC}"
    npm install -g pm2
fi

if ! command -v nginx &> /dev/null; then
    echo -e "${YELLOW}Instalando Nginx...${NC}"
    apt install -y nginx
fi

echo -e "${GREEN}✓ Sistema preparado${NC}"

# =====================================================
# 2. CRIAR ESTRUTURA DE PASTAS
# =====================================================
echo -e "${YELLOW}[2/8] Criando estrutura de pastas...${NC}"

mkdir -p $DATA_DIR
mkdir -p $UPLOADS_DIR
mkdir -p $APP_DIR

# Permissões
chmod 755 $DATA_DIR
chmod 755 $UPLOADS_DIR

echo -e "${GREEN}✓ Pastas criadas${NC}"
echo "  - $DATA_DIR"
echo "  - $UPLOADS_DIR"
echo "  - $APP_DIR"

# =====================================================
# 3. CLONAR/ATUALIZAR CÓDIGO
# =====================================================
echo -e "${YELLOW}[3/8] Baixando código do GitHub...${NC}"

if [ -d "$APP_DIR/.git" ]; then
    cd $APP_DIR
    git pull origin main
else
    rm -rf $APP_DIR/*
    git clone $REPO_URL $APP_DIR
fi

echo -e "${GREEN}✓ Código atualizado${NC}"

# =====================================================
# 4. INSTALAR DEPENDÊNCIAS
# =====================================================
echo -e "${YELLOW}[4/8] Instalando dependências Node.js...${NC}"

cd $APP_DIR
npm install --production

echo -e "${GREEN}✓ Dependências instaladas${NC}"

# =====================================================
# 5. CONFIGURAR AMBIENTE
# =====================================================
echo -e "${YELLOW}[5/8] Configurando ambiente...${NC}"

cat > $APP_DIR/.env.production << EOF
# Ambiente de Produção - POP Checklist
PORT=$PORT
DATA_PATH=$DATA_DIR
EOF

ln -sf $APP_DIR/.env.production $APP_DIR/.env

echo -e "${GREEN}✓ Ambiente configurado${NC}"
echo "  PORT=$PORT"
echo "  DATA_PATH=$DATA_DIR"

# =====================================================
# 6. CONFIGURAR NGINX
# =====================================================
echo -e "${YELLOW}[6/8] Configurando Nginx...${NC}"

cat > /etc/nginx/sites-available/pop << 'EOF'
server {
    listen 80;
    server_name pop.nordesteloc.com.br;

    access_log /var/log/nginx/pop-access.log;
    error_log /var/log/nginx/pop-error.log;

    # Servir arquivos estáticos (uploads)
    location /api/uploads/ {
        alias /data/pop/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri $uri/ =404;
    }

    # Proxy para aplicação Node.js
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
EOF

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

# =====================================================
# 7. INICIAR APLICAÇÃO
# =====================================================
echo -e "${YELLOW}[7/8] Iniciando aplicação...${NC}"

# Parar processo anterior se existir
pm2 stop pop 2>/dev/null || true
pm2 delete pop 2>/dev/null || true

# Iniciar
pm2 start $APP_DIR/backend/server.js --name pop -- --port $PORT
pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null || true

echo -e "${GREEN}✓ Aplicação iniciada${NC}"

# =====================================================
# 8. AJUSTAR PERMISSÕES FINAIS
# =====================================================
echo -e "${YELLOW}[8/8] Ajustando permissões...${NC}"

# Permissões para uploads
chown -R www-data:www-data $UPLOADS_DIR
chmod -R 755 $UPLOADS_DIR

# Permissões para banco (se existir)
if [ -f "$DATA_DIR/database.sqlite" ]; then
    chown www-data:www-data $DATA_DIR/database.sqlite
    chmod 644 $DATA_DIR/database.sqlite
fi

echo -e "${GREEN}✓ Permissões configuradas${NC}"

# =====================================================
# RESUMO
# =====================================================
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 DEPLOY CONCLUÍDO COM SUCESSO!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "📊 Status:"
pm2 status
echo ""
echo "📁 Estrutura:"
echo "  Código:   $APP_DIR"
echo "  Banco:    $DATA_DIR/database.sqlite"
echo "  Uploads:  $UPLOADS_DIR"
echo ""
echo "🌐 Acesso:"
echo "  http://147.93.10.11:$PORT"
echo "  http://147.93.10.11 (via Nginx)"
echo ""
echo "📋 Próximos passos:"
echo "  1. Copiar banco local: scp database.sqlite root@147.93.10.11:$DATA_DIR/"
echo "  2. Copiar imagens: scp -r uploads/* root@147.93.10.11:$UPLOADS_DIR/"
echo "  3. Configurar DNS: pop.nordesteloc.com.br → 147.93.10.11"
echo "  4. Instalar SSL: certbot --nginx -d pop.nordesteloc.com.br"
echo ""
