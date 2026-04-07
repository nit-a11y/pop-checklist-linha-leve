const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./backend/database/database.sqlite');

const newPassword = '1234';

db.run("UPDATE users SET password = ?", [newPassword], function(err) {
    if (err) {
        console.log('Erro:', err);
    } else {
        console.log('✅ Todas as senhas resetadas para: ' + newPassword);
    }
    db.close();
});
