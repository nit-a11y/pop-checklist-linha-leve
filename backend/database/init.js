const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

require('dotenv').config();

const DATA_PATH = process.env.DATA_PATH || null;

let dbPath;
if (DATA_PATH) {
    dbPath = path.join(DATA_PATH, 'database.sqlite');
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }
} else {
    dbPath = path.resolve(__dirname, 'database.sqlite');
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }
}

const db = new sqlite3.Database(dbPath);

// Função auxiliar para rodar comandos SQL como Promise
function runSql(sql) {
    return new Promise((resolve, reject) => {
        db.run(sql, function(err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
}

function getSql(sql) {
    return new Promise((resolve, reject) => {
        db.all(sql, function(err, rows) {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function initDb() {
    console.log("⚙️  Verificando estrutura do banco de dados...");

    try {
        // 1. Equipamentos
        await runSql(`CREATE TABLE IF NOT EXISTS equipments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            image TEXT,
            default_template_id INTEGER
        )`);

        // 2. Templates
        await runSql(`CREATE TABLE IF NOT EXISTS checklist_templates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT
        )`);

        // 3. Itens do Template
        await runSql(`CREATE TABLE IF NOT EXISTS checklist_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            template_id INTEGER,
            ordinal INTEGER,
            label TEXT NOT NULL,
            notes TEXT,
            requires_photo INTEGER DEFAULT 1,
            item_type TEXT DEFAULT 'standard', 
            FOREIGN KEY(template_id) REFERENCES checklist_templates(id)
        )`);

        // 4. MIGRATION: Verificar e Adicionar Coluna item_type se faltar
        const tableInfo = await getSql("PRAGMA table_info(checklist_items)");
        const hasItemType = tableInfo.some(col => col.name === 'item_type');

        if (!hasItemType) {
            console.log("⚠️  Coluna 'item_type' ausente. Aplicando correção...");
            await runSql("ALTER TABLE checklist_items ADD COLUMN item_type TEXT DEFAULT 'standard'");
            console.log("✅  Coluna 'item_type' criada com sucesso!");
        } else {
            console.log("✅  Coluna 'item_type' já existe.");
        }

        // 5. Checklists (Cabeçalho)
        await runSql(`CREATE TABLE IF NOT EXISTS checklists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equipment_id INTEGER,
            template_id INTEGER,
            patrimonio TEXT,
            cliente_nome TEXT,
            responsavel TEXT,
            created_at DATETIME DEFAULT (datetime('now', 'localtime'))
        )`);

        // 6. Respostas do Checklist
        await runSql(`CREATE TABLE IF NOT EXISTS checklist_item_answers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            checklist_id INTEGER,
            item_id INTEGER,
            answer TEXT,
            obs TEXT,
            FOREIGN KEY(checklist_id) REFERENCES checklists(id),
            FOREIGN KEY(item_id) REFERENCES checklist_items(id)
        )`);

        // 7. Fotos
        await runSql(`CREATE TABLE IF NOT EXISTS checklist_photos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            checklist_id INTEGER,
            item_answer_id INTEGER,
            filepath TEXT,
            FOREIGN KEY(checklist_id) REFERENCES checklists(id),
            FOREIGN KEY(item_answer_id) REFERENCES checklist_item_answers(id)
        )`);

        // 8. Usuários do Sistema
        await runSql(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT DEFAULT 'mechanic',
            active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT (datetime('now', 'localtime')),
            last_login DATETIME
        )`);

        // Criar usuário admin padrão se não existir
        const adminExists = await getSql("SELECT id FROM users WHERE username = 'admin'");
        if (!adminExists) {
            console.log("⚠️  Criando usuário admin padrão...");
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash('nordeste123', 10);
            await runSql(
                "INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)",
                ['admin', hashedPassword, 'Administrador', 'admin']
            );
            console.log("✅ Usuário admin criado! User: admin | Senha: nordeste123");
        } else {
            console.log("✅ Tabela de usuários verificada.");
        }

        console.log("🎉  Banco de dados pronto para uso.");

    } catch (error) {
        console.error("❌  Erro ao inicializar banco:", error);
    } finally {
        db.close();
    }
}

initDb();