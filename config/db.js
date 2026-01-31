const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'jajasalu2',
  database: 'tom_ford'
});

connection.connect((err) => {
  if (err) {
    console.error('Error conectando a la DB:', err.stack);
    return;
  }
  console.log('✅ Conectado a MySQL');
});

// ¡OJO! Borra cualquier línea que diga connection.end() aquí abajo
module.exports = connection;