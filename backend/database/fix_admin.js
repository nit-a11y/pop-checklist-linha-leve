const sqlite3 = require('sqlite3').verbose();
const db = require('sqlite3').verbose();

const database = new db.Database('./backend/database/database.sqlite');

database.run("UPDATE users SET role = 'admin' WHERE username = 'adm'", function(err) {
    if (err) {
        console.error('Erro:', err);
    } else {
        console.log('✅ADM definido como admin');
    }
    database.close();
});
