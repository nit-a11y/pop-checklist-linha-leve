const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const testUser = 'caique';
const testPass = '1234546';

db.get("SELECT * FROM users WHERE username = ?", [testUser], async (err, user) => {
    if (err) {
        console.log('Erro:', err);
    } else if (!user) {
        console.log('Usuário não encontrado');
    } else {
        console.log('Usuário encontrado:', user.username, user.name, user.role);
        const valid = await bcrypt.compare(testPass, user.password);
        console.log('Senha válida:', valid);
    }
    db.close();
});
