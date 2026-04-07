/**
 * populate_checklists.js
 *
 * 🚀 Popula o banco de dados com TODOS os templates.
 *    Usa imagens online para evitar erros de arquivo não encontrado.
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
const PLACEHOLDER_IMG = "https://placehold.co/100x100?text=Foto";

// --- DADOS: FERRAMENTAS ELÉTRICAS ---
const FERRAMENTAS_ELETRICAS = [
  {
    name: "MARTELETE PERFURADOR ROMPEDOR 2,7KG",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar carcaça;", "Verificar porta-ferramentas;", "Verificar luva de proteção;",
      "Realizar calço na bobina;", "Verificar rolamentos;", "Verificar comutador de reversão;",
      "Verificar as três funções: furar, romper e perfurar;", "Verificar empunhadeira;", "Reapertar os parafusos;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "MARTELO ROMPEDOR 11KG",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar carcaça;", "Verificar porta-ferramentas;", "Verificar luva de proteção;",
      "Realizar calço na bobina;", "Verificar rolamentos;", "Verificar regulador de rotação;",
      "Verificar tábua de conexão;", "Verificar empunhadeira;", "Reapertar os parafusos;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "MARTELO DEMOLIDOR 30KG",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar carcaça;", "Verificar porta-ferramentas;", "Verificar alça de travamento da ferramenta;",
      "Realizar calço na bobina;", "Verificar rolamentos;", "Verificar regulador de rotação;",
      "Reapertar os parafusos;", "Verificar bujão roscado;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "ESMERILHADEIRA ANGULAR 4 1/2",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar carcaça;", "Realizar calço na bobina;", "Verificar rolamentos;", "Verificar capa de proteção;",
      "Verificar chave de dois pinos;", "Verificar empunhadeira;", "Verificar porca;", "Verificar flange de fixação;",
      "Verificar botão liga/desliga;", "Verificar pino trava da carcaça de engrenagem;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "SERRA CIRCULAR",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar carcaça;", "Verificar proteção do disco;", "Verificar placa base;", "Realizar calço na bobina;",
      "Verificar chave Allen;", "Verificar flanges;", "Verificar parafusos de fixação do disco;",
      "Verificar pino trava do disco;", "Verificar parafusos, porcas e regulagem;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "PARAFUSADEIRA/FURADEIRA BATERIA",
    description: "Inspeção visual e operacional - Bateria",
    items: [
      "Verificação da carcaça;", "Verificar baterias e carregadores;", "Verificar maleta;",
      "Verificação do mandril;", "Verificação do interruptor;", "Verificação da caixa de engrenagem;",
      "Verificação do comutador de velocidade;", "Verificar placa de patrimônio;"
    ],
  },
  {
    name: "SERRA MÁRMORE",
    description: "Inspeção visual e operacional - Elétrica",
    items: [
      "Verificar o visual geral do equipamento;", "Verificar cabo com plug padrão;", "Verificar escovas de carvão;",
      "Verificar placa base;", "Realizar calço na bobina;", "Verificar chave Allen;", "Verificar flanges;",
      "Verificar parafusos de fixação do disco;", "Verificar parafusos de regulagem;", "Verificar caixa de engrenagem;",
      "Verificar tampas do porta-escovas;", "Verificar placa de patrimônio;"
    ],
  }
];

// --- DADOS: LINHA LEVE ---
const LINHA_LEVE = [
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

const ALL_CHECKLISTS = [...FERRAMENTAS_ELETRICAS, ...LINHA_LEVE];

function runAsync(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

(async () => {
  console.log("🚀 Iniciando população com imagens placeholder online...");
  const db = new sqlite3.Database(DB_FILE);

  try {
    for (const tplData of ALL_CHECKLISTS) {
      console.log(`➡ ${tplData.name}`);
      const tpl = await runAsync(db, "INSERT INTO checklist_templates (name, description) VALUES (?, ?)", [tplData.name, tplData.description || ""]);
      const templateId = tpl.lastID;

      let i = 1;
      const itemIds = [];
      for (const item of tplData.items) {
        let label = item;
        let type = 'standard';
        if (typeof item === 'object') {
          label = item.label;
          type = item.type;
        }
        const itemRes = await runAsync(db, `INSERT INTO checklist_items (template_id, label, notes, ordinal, requires_photo, item_type) VALUES (?, ?, ?, ?, ?, ?)`, [templateId, label, "", i, 1, type]);
        itemIds.push(itemRes.lastID);
        i++;
      }

      // Checklist Exemplo
      const checklist = await runAsync(db, `INSERT INTO checklists (equipment_id, template_id, patrimonio, cliente_nome, responsavel) VALUES (?, ?, ?, ?, ?)`, [null, templateId, `EX-${Math.floor(Math.random()*100)}`, "Cliente Teste", "Sistema"]);
      
      for (const itemId of itemIds) {
        const ans = await runAsync(db, `INSERT INTO checklist_item_answers (checklist_id, item_id, answer, obs) VALUES (?, ?, ?, ?)`, [checklist.lastID, itemId, "OK", "Auto"]);
        // USO DE PLACEHOLDER ONLINE PARA EVITAR 404
        await runAsync(db, `INSERT INTO checklist_photos (checklist_id, item_answer_id, filepath) VALUES (?, ?, ?)`, [checklist.lastID, ans.lastID, PLACEHOLDER_IMG]);
      }
    }
    
    // Equipamentos
    const templates = await new Promise((resolve) => { db.all("SELECT id, name FROM checklist_templates", (err, rows) => resolve(rows)); });
    for(const t of templates) {
        const exists = await new Promise(r => db.get("SELECT id FROM equipments WHERE name = ?", [t.name], (e, row)=>r(row)));
        if (!exists) {
            await runAsync(db, "INSERT INTO equipments (name, default_template_id, image) VALUES (?, ?, ?)", [t.name, t.id, PLACEHOLDER_IMG]);
        }
    }

    console.log("\n🎉 Dados inseridos com sucesso! Imagens 404 corrigidas.");
  } catch (err) {
    console.error("❌ Erro:", err);
  } finally {
    db.close();
  }
})();