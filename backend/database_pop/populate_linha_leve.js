/**
 * populate_linha_leve.js
 *
 * 🚀 Popula o banco de dados com templates da LINHA LEVE.
 *    Atualizado com itens especiais de manutenção de óleo.
 */

const path = require("path");
const sqlite3 = require("sqlite3").verbose();
require('dotenv').config();

const DATA_PATH = process.env.DATA_PATH || null;
let DB_FILE;
if (DATA_PATH) {
    DB_FILE = path.join(DATA_PATH, 'database.sqlite');
} else {
    DB_FILE = path.resolve(__dirname, 'database.sqlite');
}

const CHECKLISTS = [
  {
    name: "CHECKLIST – MOTOVIBRADOR GASOLINA",
    description: "Checklist visual de liberação para Motovibrador Gasolina",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);",
      "Inspeção dos coxins antivibração;", "Verificação de vazamentos de óleo;", "Verificação de vazamentos de combustível;",
      "Conferir falta de peças;", "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;",
      "Verificação do tanque de combustível (peneira, tampa e oxidação);", "Verificação da partida retrátil;",
      "Verificação do filtro completo;", "Verificação de folga no afogador;", "Verificação da chaveta do engate;",
      "Verificar folga do acoplamento;", "Verificação de folga no cachimbo;", "Reaperto geral de parafusos;",
      "Teste de funcionamento geral (rotação, ruídos);", "Retirada de combustível do tanque e carburador."
    ]
  },
  {
    name: "CHECKLIST – COMPACTADOR DE SOLOS",
    description: "Checklist visual e funcional de Compactador de Solos",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);",
      "Inspeção da sapata, sanfona e coxins;", "Verificação de vazamentos de óleo;", "Verificação de vazamentos de combustível;",
      "Conferir falta de peças;", "Verificação do nível de óleo do motor;", "Inspeção das mangueiras de combustível;",
      "Teste do funcionamento da chave liga/desliga;", "Inspeção do cachimbo;", "Verificação da partida;",
      "Verificação da torneira de combustível;", "Verificação do tanque de combustível (peneira, tampa);",
      "Verificação do filtro completo (papel, esponja);", "Reaperto geral de parafusos;",
      // ITEM ESPECIAL ADICIONADO AQUI
      { label: "Verificação de nível de óleo da caixa de engrenagem", type: "maintenance_oil" },
      "Teste de funcionamento geral (ruídos, rotação, vibração, vazamentos);", "Retirada de combustível do tanque e carburador."
    ]
  },
  {
    name: "CHECKLIST – CORTADORA DE PISO",
    description: "Checklist completo de inspeção visual e operacional da Cortadora de Piso",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);", "Verificação de vazamentos de óleo;",
      "Verificação de vazamentos de combustível;", "Conferir falta de peças;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Teste do funcionamento da chave liga/desliga;", "Verificação do nível de óleo do motor;", "Verificação do sistema de transmissão (polias, correias e rolamentos);",
      "Inspeção do sistema de ajuste de profundidade (escala de regulagem);", "Inspeção do cachimbo;", "Verificação da partida;",
      "Inspeção das rodas e sistema de rodagem;", "Verificação da proteção da lâmina (carenagem de segurança);", "Verificação do sistema de refrigeração (reservatório d’água);",
      "Inspeção do filtro de ar;", "Verificação da proteção da correia;", "Verificação de folga no afogador;",
      "Verificação das chaves do disco;", "Verificação da manopla do puxador (manípulo de regulagem);", "Verificar pontos de lubrificação;",
      "Reaperto geral de parafusos;", "Teste de funcionamento geral (motor, aceleração, ruídos);", "Retirada de combustível do tanque e carburador."
    ]
  },
  {
    name: "CHECKLIST – GERADOR DE ENERGIA 15 HP",
    description: "Checklist visual e funcional para Gerador de Energia 15 HP",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);", "Verificação de vazamentos de óleo;",
      "Verificação de vazamentos de combustível;", "Conferir falta de peças;", "Verificação do nível de óleo do motor;",
      "Verificação da chave geral de energia;", "Verificação do painel de controle;", "Teste das tomadas e conexões elétricas;",
      "Verificação do disjuntor de proteção;", "Teste de funcionamento geral com carga simulada (se possível);", "Verificação da partida;",
      "Verificação do tanque de combustível (peneira, tampa e oxidação);", "Inspeção do cachimbo;", "Inspeção do filtro de ar;",
      "Inspeção do porta escovas;", "Teste de funcionamento geral (motor, aceleração, ruídos);", "Reaperto geral de parafusos;",
      "Retirada de combustível do tanque e do carburador."
    ]
  },
  {
    name: "CHECKLIST – GERADOR DE ENERGIA 19 HP",
    description: "Checklist visual e funcional para Gerador de Energia 19 HP",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);", "Verificação de vazamentos de óleo;",
      "Verificação de vazamentos de combustível;", "Conferir falta de peças;", "Verificação do nível de óleo do motor;",
      "Verificação da chave geral de energia;", "Verificação do painel de controle;", "Teste das tomadas e conexões elétricas;",
      "Verificação do disjuntor de proteção;", "Teste de funcionamento geral com carga simulada (se possível);", "Verificação da partida;",
      "Verificação do tanque de combustível (peneira, tampa e oxidação);", "Inspeção do cachimbo;", "Inspeção do filtro de ar;",
      "Inspeção do porta escovas;", "Teste de funcionamento geral (motor, aceleração, ruídos);", "Reaperto geral de parafusos;",
      "Retirada de combustível do tanque e do carburador."
    ]
  },
  {
    name: "CHECKLIST – PLACA VIBRATÓRIA 120 KG",
    description: "Checklist de inspeção e teste para Placa Vibratória 120 kg",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);", "Inspeção dos coxins antivibração;",
      "Verificação de vazamentos de óleo;", "Verificação de vazamentos de combustível;", "Conferir falta de peças;",
      "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Verificação da partida retrátil;", "Verificação do filtro completo;", "Verificação de folga no afogador;",
      "Verificação da folga no eixo excêntrico;", 
      // ITEM ESPECIAL ADICIONADO AQUI
      { label: "Verificação do embolo (Nível Óleo)", type: "maintenance_oil" },
      "Verificação da embreagem;", "Verificação de folga no cachimbo;",
      "Reaperto geral de parafusos;", "Teste de funcionamento geral (rotação, ruídos);", "Retirada de combustível do tanque e carburador."
    ]
  },
  {
    name: "CHECKLIST – PLACA VIBRATÓRIA 209 KG",
    description: "Checklist completo da Placa Vibratória 209 kg",
    items: [
      "Verificação visual geral do equipamento;", "Inspeção da estrutura (trincas, amassados);", "Inspeção dos coxins antivibração;",
      "Verificação de vazamentos de óleo;", "Verificação de vazamentos de combustível;", "Conferir falta de peças;",
      "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Verificação da partida retrátil;", "Verificação do filtro completo;", "Verificação de folga no afogador;",
      "Verificação do nível de óleo hidráulico;", "Verificação da embreagem;", "Verificação de folga no cachimbo;",
      "Verificação do óleo da caixa de reversão (caso necessário);", "Reaperto geral de parafusos;",
      "Teste de funcionamento geral (rotação, ruídos);", "Retirada de combustível do tanque e carburador."
    ]
  },
  {
    name: "CHECKLIST – MOTOR 5.5 HP",
    description: "Checklist funcional e de segurança para Motor 5.5 HP (relacionado à Placa 120 kg)",
    items: [
      "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Verificação da partida retrátil;", "Verificação do filtro completo;", "Verificação de folga no afogador;",
      "Verificação de folga no cachimbo;", "Teste de RPM;", "Reaperto dos parafusos;", "Verificação geral (relacionado à Placa 120 kg)."
    ]
  },
  {
    name: "CHECKLIST – MOTOR 8.5 HP",
    description: "Checklist funcional e de segurança para Motor 8.5 HP",
    items: [
      "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Verificação da partida retrátil;", "Verificação do filtro completo;", "Verificação de folga no afogador;",
      "Verificação de folga no cachimbo;", "Teste de RPM;", "Reaperto dos parafusos;", "Verificação geral."
    ]
  },
  {
    name: "CHECKLIST – MOTOR 13 HP",
    description: "Checklist funcional e de segurança para Motor 13 HP",
    items: [
      "Verificação do nível de óleo do motor;", "Verificação da chave liga/desliga;", "Verificação do tanque de combustível (peneira, tampa e oxidação);",
      "Verificação da partida retrátil;", "Verificação do filtro completo;", "Verificação de folga no afogador;",
      "Verificação de folga no cachimbo;", "Teste de RPM;", "Reaperto dos parafusos;", "Verificação geral."
    ]
  }
];

// ------------------------------
// 🧱 FUNÇÕES AUXILIARES
// ------------------------------
function runAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

// ------------------------------
// 🚀 EXECUÇÃO PRINCIPAL
// ------------------------------
(async () => {
  console.log("🚀 Iniciando população de checklists LINHA LEVE (Com Itens Especiais)...");
  console.log("📂 Banco de dados:", DB_FILE);

  const db = new sqlite3.Database(DB_FILE);

  try {
    for (const tplData of CHECKLISTS) {
      console.log(`\n➡ Criando template: ${tplData.name}`);
      const tpl = await runAsync(
        db,
        "INSERT INTO checklist_templates (name, description) VALUES (?, ?)",
        [tplData.name, tplData.description || ""]
      );
      const templateId = tpl.lastID;

      // Inserir itens
      let i = 1;
      const itemIds = [];
      
      for (const item of tplData.items) {
        let label = item;
        let type = 'standard';
        
        // Verifica se é um item complexo (Objeto)
        if (typeof item === 'object') {
          label = item.label;
          type = item.type;
        }

        const itemRes = await runAsync(
          db,
          `INSERT INTO checklist_items (template_id, label, notes, ordinal, requires_photo, item_type)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [templateId, label, "", i, 1, type]
        );
        itemIds.push(itemRes.lastID);
        i++;
      }

      // Criar checklist dummy
      const checklist = await runAsync(
        db,
        `INSERT INTO checklists (equipment_id, template_id, patrimonio, cliente_nome, responsavel)
         VALUES (?, ?, ?, ?, ?)`,
        [null, templateId, "EXEMPLO-LEVE", "Cliente Exemplo", "Técnico Linha Leve"]
      );
      const checklistId = checklist.lastID;

      // Inserir respostas e fotos (Schema correto)
      for (const itemId of itemIds) {
        const ans = await runAsync(
          db,
          `INSERT INTO checklist_item_answers (checklist_id, item_id, answer, obs)
           VALUES (?, ?, ?, ?)`,
          [checklistId, itemId, "OK", "Teste automático"]
        );

        await runAsync(
          db,
          `INSERT INTO checklist_photos (checklist_id, item_answer_id, filepath)
           VALUES (?, ?, ?)`,
          [checklistId, ans.lastID, `assets/images/placeholder.png`]
        );
      }

      console.log(`   ✅ Checklist de exemplo criado.`);
    }

    console.log("\n🎉 Dados da LINHA LEVE (com itens especiais de óleo) inseridos com sucesso!");
  } catch (err) {
    console.error("❌ Erro durante a execução:", err);
  } finally {
    db.close();
  }
})();