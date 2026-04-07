#!/bin/bash
# =====================================================
# SCRIPT DE DEPLOY - POP Checklist Linha Leve
# Para VPS Ubuntu 22.04 LTS
# =====================================================

set -e

echo "🚀 Iniciando deploy do POP..."

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Variáveis
REPO_URL="https://github.com/nit-a11y/pop-checklist-linha-leve.git"
APP_DIR="/var/www/nordesteloc/pop"
DATA_DIR="/data/pop"
PORT=3238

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

# 4. Criar estrutura de pastas
echo -e "${YELLOW}4. Criando estrutura de pastas...${NC}"
mkdir -p $DATA_DIR/uploads
mkdir -p $APP_DIR
echo -e "${GREEN}✓ Pastas criadas${NC}"

# 5. Clonar repositório
echo -e "${YELLOW}5. Clonando repositório...${NC}"
if [ -d "$APP_DIR/.git" ]; then
    echo "Repositório já existe, fazendo pull..."
    cd $APP_DIR && git pull origin main
else
    git clone $REPO_URL $APP_DIR
fi
echo -e "${GREEN}✓ Código atualizado${NC}"

# 6. Instalar dependências
echo -e "${YELLOW}6. Instalando dependências...${NC}"
cd $APP_DIR
npm install --production
echo -e "${GREEN}✓ Dependências instaladas${NC}"

# 7. Configurar ambiente
echo -e "${YELLOW}7. Configurando ambiente...${NC}"
cat > .env.production << EOF
PORT=$PORT
DATA_PATH=$DATA_DIR
EOF

ln -sf .env.production .env
echo -e "${GREEN}✓ Ambiente configurado${NC}"

# 8. Ajustar permissões
echo -e "${YELLOW}8. Ajustando permissões...${NC}"
chmod 755 $DATA_DIR
chmod 755 $DATA_DIR/uploads
chown -R www-data:www-data $DATA_DIR/uploads
echo -e "${GREEN}✓ Permissões ajustadas${NC}"

# 9. Iniciar com PM2
echo -e "${YELLOW}9. Iniciando aplicação...${NC}"
pm2 stop pop 2>/dev/null || true
pm2 delete pop 2>/dev/null || true
pm2 start backend/server.js --name pop -- --port $PORT
pm2 save

echo -e "${GREEN}✓ Aplicação iniciada na porta $PORT${NC}"

# 10. Status
echo ""
echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}🎉 DEPLOY CONCLUÍDO!${NC}"
echo -e "${GREEN}=================================================${NC}"
echo ""
echo "📊 Status do PM2:"
pm2 status
echo ""
echo "📝 Comandos úteis:"
echo "  pm2 logs pop       - Ver logs"
echo "  pm2 restart pop    - Reiniciar"
echo "  pm2 stop pop       - Parar"
echo ""
echo "🌐 Aplicação rodando em: http://$(hostname -I | awk '{print $1}'):$PORT"
echo ""
