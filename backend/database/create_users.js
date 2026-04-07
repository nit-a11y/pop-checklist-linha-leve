const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Lista de responsáveis únicos (obtido do banco)
const responsaveis = [
    "Responsável Exemplo",
    "CAIQUE",
    "ZAQUEL ",
    "Gabriel Sales ",
    "Gustavo ",
    "Ailton ",
    "Ithalo Cordeiro",
    "",
    "Ithalo Cordeiro ",
    "Rian",
    "Ailton",
    "Gabriel ",
    "Gabriel",
    "Rian ",
    "18555",
    "GABRIEL",
    "ZAQUEL",
    "Ithalo cordeiro",
    "Gustavo",
    "ADM",
    "RIAN",
    "Gabriel Sales",
    "Caique",
    "Leandro anjos",
    "Zaquel"
];

// Normalizar nomes: UPPERCASE + trim + remover espaços extras
const uniqueNames = [...new Set(responsaveis.map(n => n.trim().toUpperCase()).filter(n => n && n !== ''))].sort();

console.log("📋 Nomes normalizados encontrados:");
uniqueNames.forEach(n => console.log("  - " + n));
console.log(`\nTotal: ${uniqueNames.length} usuários`);

async function createUsers() {
    const defaultPassword = "1234546";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    let created = 0;
    let skipped = 0;
    
    for (const name of uniqueNames) {
        // Verificar se já existe
        const exists = await new Promise((resolve) => {
            db.get("SELECT id FROM users WHERE username = ?", [name.toLowerCase()], (err, row) => {
                resolve(!!row);
            });
        });
        
        if (exists) {
            console.log(`⏭️  Pulando: ${name} (já existe)`);
            skipped++;
            continue;
        }
        
        // Criar usuário
        const role = name === 'ADMIN' || name === 'ADM' ? 'admin' : 'mechanic';
        
        await new Promise((resolve, reject) => {
            db.run(
                "INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)",
                [name.toLowerCase(), hashedPassword, name, role],
                function(err) {
                    if (err) reject(err);
                    else resolve(this);
                }
            );
        });
        
        console.log(`✅ Criado: ${name} (${role})`);
        created++;
    }
    
    console.log(`\n🎉 Concluído! Criados: ${created}, Pulados: ${skipped}`);
    console.log(`📝 Senha padrão para todos: ${defaultPassword}`);
    
    db.close();
}

createUsers().catch(console.error);
