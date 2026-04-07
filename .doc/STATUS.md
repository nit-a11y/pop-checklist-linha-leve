# 🚀 STATUS DO PROJETO - 07/04/2026

## ✅ CONCLUÍDO AGORA

### Git/GitHub
- ✅ Repositório criado: `pop-checklist-linha-leve`
- ✅ Código enviado: https://github.com/nit-a11y/pop-checklist-linha-leve
- ✅ 48 arquivos no repositório
- ✅ Branch main configurada

### Arquivos de Deploy Preparados
- ✅ `deploy-vps.sh` - Script automático de instalação
- ✅ `nginx-pop.conf` - Configuração Nginx
- ✅ `ssl-certbot.sh` - Comandos para SSL

---

## 📋 PRÓXIMOS PASSOS

### 🔴 CRÍTICO - VPS Hostinger

**Acesse:** https://www.hostinger.com.br/servidor-vps

| Configuração | Valor |
|--------------|-------|
| Plano | **VPS KVM 2** |
| Sistema | **Ubuntu 22.04 LTS** |
| Localização | São Paulo (Brasil) |
| Preço | ~R$ 60/mês |

---

### Passo a Passo VPS

Após contratar a VPS e receber o IP:

```bash
# 1. Conectar via SSH (substitua IP_DA_VPS)
ssh root@IP_DA_VPS

# 2. Baixar e executar script de deploy
curl -O https://raw.githubusercontent.com/nit-a11y/pop-checklist-linha-leve/main/.doc/deploy-vps.sh
chmod +x deploy-vps.sh
./deploy-vps.sh

# 3. Instalar Nginx
apt install -y nginx

# 4. Configurar Nginx
cp .doc/nginx-pop.conf /etc/nginx/sites-available/pop
ln -s /etc/nginx/sites-available/pop /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx

# 5. Configurar SSL
certbot --nginx -d pop.nordesteloc.com.br
```

---

### 🔴 CRÍTICO - DNS

**Acesse:** https://registro.br

| Tipo | Nome | Valor |
|------|------|-------|
| A | pop | IP_DA_VPS |

---

## 📁 Estrutura do Projeto no GitHub

```
pop-checklist-linha-leve/
├── .doc/                    # Documentação
│   ├── deploy-vps.sh        # Script de deploy ⭐
│   ├── nginx-pop.conf       # Config Nginx ⭐
│   ├── ssl-certbot.sh       # SSL ⭐
│   └── ...                  # Outros docs
├── backend/                 # Node.js + Express
│   ├── server.js
│   └── database/
├── frontend/                # HTML/CSS/JS
│   ├── index.html
│   ├── admin.html
│   ├── login.html
│   └── ...
├── .env.example
├── .gitignore
└── package.json
```

---

## 💰 Custos

| Item | Mensal |
|------|--------|
| VPS KVM2 Hostinger | R$ 60,00 |
| Manutenção E-deas | R$ 175,00 |
| **TOTAL** | **R$ 235,00** |

---

## 📞 Contatos

- **Vinicius:** Dúvidas técnicas VPS
- **Kelsen:** Migração site WordPress

---

## 🎯 Resumo Visual

```
[SEU PC] → [GITHUB] → [VPS HOSTINGER]
    ✅          ✅           ⬜
   Pronto     Pronto      PENDENTE
```

**Próxima ação:** Contratar VPS na Hostinger
