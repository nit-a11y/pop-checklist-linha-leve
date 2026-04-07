#!/bin/bash
# =====================================================
# SCRIPT DE MIGRAÇÃO - Banco Local → VPS
# =====================================================
# Uso: ./migrate-to-vps.sh USUARIO@IP_DA_VPS

set -e

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar argumento
if [ -z "$1" ]; then
    echo -e "${RED}❌ Erro: Informe o usuário e IP da VPS${NC}"
    echo "Uso: ./migrate-to-vps.sh root@192.168.1.100"
    exit 1
fi

VPS_HOST="$1"
LOCAL_DB="backend/database/database.sqlite"
LOCAL_UPLOADS="frontend/assets/uploads"
VPS_DATA_DIR="/data/pop"

echo -e "${YELLOW}🚀 Iniciando migração para $VPS_HOST...${NC}"

# 1. Verificar arquivos locais
echo -e "${YELLOW}1. Verificando arquivos locais...${NC}"
if [ ! -f "$LOCAL_DB" ]; then
    echo -e "${RED}❌ Banco de dados local não encontrado: $LOCAL_DB${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Banco local encontrado: $(du -h $LOCAL_DB | cut -f1)${NC}"

if [ -d "$LOCAL_UPLOADS" ]; then
    UPLOAD_SIZE=$(du -sh $LOCAL_UPLOADS 2>/dev/null | cut -f1 || echo "0")
    echo -e "${GREEN}✅ Pasta de uploads encontrada: $UPLOAD_SIZE${NC}"
else
    echo -e "${YELLOW}⚠️ Pasta de uploads não encontrada (pode estar vazia)${NC}"
fi

# 2. Criar estrutura na VPS
echo -e "${YELLOW}2. Criando estrutura na VPS...${NC}"
ssh $VPS_HOST "mkdir -p $VPS_DATA_DIR/uploads && chmod 755 $VPS_DATA_DIR"
echo -e "${GREEN}✅ Estrutura criada${NC}"

# 3. Enviar banco de dados
echo -e "${YELLOW}3. Enviando banco de dados...${NC}"
scp $LOCAL_DB $VPS_HOST:$VPS_DATA_DIR/database.sqlite
ssh $VPS_HOST "chmod 644 $VPS_DATA_DIR/database.sqlite"
echo -e "${GREEN}✅ Banco enviado${NC}"

# 4. Enviar fotos (se existirem)
if [ -d "$LOCAL_UPLOADS" ] && [ "$(ls -A $LOCAL_UPLOADS 2>/dev/null)" ]; then
    echo -e "${YELLOW}4. Enviando fotos...${NC}"
    scp -r $LOCAL_UPLOADS/* $VPS_HOST:$VPS_DATA_DIR/uploads/
    ssh $VPS_HOST "chmod 755 $VPS_DATA_DIR/uploads && chmod 644 $VPS_DATA_DIR/uploads/*"
    echo -e "${GREEN}✅ Fotos enviadas${NC}"
else
    echo -e "${YELLOW}4. Nenhuma foto para enviar${NC}"
fi

# 5. Verificação
echo ""
echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}🎉 MIGRAÇÃO CONCLUÍDA!${NC}"
echo -e "${GREEN}=================================================${NC}"
echo ""
ssh $VPS_HOST "ls -lh $VPS_DATA_DIR/"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANTE:${NC}"
echo "   O sistema na VPS vai detectar o banco existente"
echo "   e usar os dados migrados automaticamente."
echo ""
echo -e "${YELLOW}Próximo passo:${NC}"
echo "   1. Acesse a VPS: ssh $VPS_HOST"
echo "   2. Execute o deploy: ./deploy-vps.sh"
echo ""
