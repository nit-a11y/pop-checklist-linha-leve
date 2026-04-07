# Comandos para instalar SSL com Certbot

# 1. Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# 2. Gerar certificado e configurar automaticamente
sudo certbot --nginx -d pop.nordesteloc.com.br

# Durante a instalação:
# - Digite seu email
# - Aceite os termos (A)
# - Opte por receber emails (Y/N - sua escolha)
# - Escolha REDIRECIONAR HTTP para HTTPS (recomendado)

# 3. Verificar renovação automática
sudo certbot renew --dry-run

# 4. Testar configuração Nginx
sudo nginx -t

# 5. Reiniciar Nginx
sudo systemctl restart nginx

# Certbot cria automaticamente um cron job para renovação
# Não precisa configurar manualmente
