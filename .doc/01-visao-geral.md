# 📊 Visão Geral do Sistema POP

## 🎯 Propósito

Sistema de **Checklist de Manutenção Preventiva** para equipamentos de linha leve da Nordeste Locações. Permite:

- Realizar inspeções visuais e operacionais de equipamentos
- Registrar histórico de manutenções (troca de óleo)
- Gerenciar templates de checklist personalizáveis
- Controlar acesso por usuários (mecânicos e administradores)

## 🏢 Contexto Organizacional

**Empresa:** Nordeste Locações  
**Setor:** Locação de equipamentos para construção civil  
**Responsável:** NIT (Núcleo de Inovação Tecnológica) - Caíque  

## 🚀 Sistemas do Ecossistema

| Sistema | Porta | Subdomínio | Descrição |
|---------|-------|------------|-----------|
| POP | 3238 | pop.nordesteloc.com.br | Checklist de Manutenção (ESTE) |
| PRD | 3234 | prd.nordesteloc.com.br | PRD - Sistema de PRD |
| RH+ | 3235 | rh.nordesteloc.com.br | RH+ - Recursos Humanos |
| MANUEXT | 3236 | manuext.nordesteloc.com.br | Manutenção Externa |
| Matriz | 3237 | matriz.nordesteloc.com.br | Sistema Matriz |
| Site | 80/443 | nordesteloc.com.br | Site institucional WordPress |

## 🛠️ Tipos de Equipamentos Cadastrados

### Ferramentas Elétricas (7 tipos)
1. Martelete Perfurador Rompedor 2,7kg
2. Martelo Rompedor 11kg
3. Martelo Demolidor 30kg
4. Esmerilhadeira Angular 4 1/2
5. Serra Circular
6. Parafusadeira/Furadeira Bateria
7. Serra Mármore

### Linha Leve (10 tipos)
1. Motovibrador Gasolina
2. Compactador de Solos
3. Cortadora de Piso
4. Gerador de Energia 15 HP
5. Gerador de Energia 19 HP
6. Placa Vibratória 120 KG
7. Placa Vibratória 209 KG
8. Motor 5.5 HP
9. Motor 8.5 HP
10. Motor 13 HP

## 📊 Volumetria

| Métrica | Valor |
|---------|-------|
| Tamanho total | ~190 MB |
| Banco de dados | ~0.36 MB |
| Fotos/Uploads | ~180 MB |
| Previsão crescimento (12m) | 1-3 GB |

## 🎯 Funcionalidades Principais

### Para Mecânicos
- Realizar checklists de inspeção
- Ver histórico próprio de checklists
- Acessar histórico de trocas de óleo

### Para Administradores
- CRUD de templates de checklist
- CRUD de equipamentos
- Visualizar todos os checklists
- Filtrar por mecânico, patrimônio e data
- Histórico completo de manutenções

## 🔧 Item Especial: Manutenção de Óleo

Alguns itens de checklist possuem tipo `maintenance_oil` que permite:
- Registrar nível do óleo (Normal/Baixo/Crítico)
- Registrar ação preventiva (Nenhuma/Precisa Trocar/Troca Realizada)
- Calcular próxima troca (+3 meses)
- Alertar quando a troca está atrasada

---
