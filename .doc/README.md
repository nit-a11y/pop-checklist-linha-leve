# 🗂️ ÍNDICE DE DOCUMENTAÇÃO - Sistema POP Manutenção

## 📋 Documentos Disponíveis

| Arquivo | Descrição |
|---------|-----------|
| `01-visao-geral.md` | Visão geral do sistema, propósito e contexto |
| `02-estrutura-projeto.md` | Estrutura de pastas e arquivos |
| `03-apis-endpoints.md` | Documentação completa de APIs REST |
| `04-database-schema.md` | Schema do banco de dados SQLite |
| `05-funcoes-helpers.md` | Funções auxiliares e middlewares |
| `06-frontend-components.md` | Componentes e páginas do frontend |
| `07-variaveis-ambiente.md` | Configuração de variáveis de ambiente |
| `08-deploy-producao.md` | Análise do plano de execução e pendências |
| `09-checklist-migracao.md` | Checklist detalhado para migração VPS |

## 🎯 Resumo Rápido

**Nome:** POP - Sistema de Checklist de Manutenção  
**Stack:** Node.js + Express + SQLite + HTML/Vanilla JS  
**Porta:** 3238  
**Domínio:** pop.nordesteloc.com.br  

## 📁 Estrutura Resumida

```
backend/
├── server.js              # Servidor Express (APIs + Auth)
└── database/
    ├── init.js            # Inicialização do banco
    ├── populate_checklists.js  # Seed de dados
    └── database.sqlite    # Banco SQLite

frontend/
├── index.html             # Dashboard
├── login.html             # Tela de login
├── admin.html             # Painel administrativo
├── checklist.html         # Formulário de checklist
├── css/                   # Estilos globais
├── js/
│   ├── auth.js            # Autenticação JWT
│   └── pages/             # Lógica das páginas
└── assets/                # Imagens e uploads
```

## 🔐 Usuários Padrão

| Usuário | Senha | Papel |
|---------|-------|-------|
| admin | 1234 | Administrador |
| caique | 1234 | Mecânico |
| zaquel | 1234 | Mecânico |
| gabriel | 1234 | Mecânico |
| rian | 1234 | Mecânico |
| gustavo | 1234 | Mecânico |
| ailton | 1234 | Mecânico |
| ithalo | 1234 | Mecânico |
| leandro | 1234 | Mecânico |

---
*Documentação gerada automaticamente - NIT*  
*Data: 07/04/2026*
