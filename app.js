const express = require('express');
const app = express();
const db = require('./config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const SECRET_KEY = "clave_secreta_tom_ford"; // Tu llave maestra 
// Middleware para verificar el Token (Requerimiento de tu tarea)
const verificarToken = (req, res, next) => {
    // Buscamos el token en los Headers
    const token = req.headers['authorization'];

    if (!token) {
        const error = new Error("Acceso denegado. No tienes el pase VIP (Token).");
        error.status = 403;
        return next(error);
    }

    try {
        // Quitamos la palabra 'Bearer ' si es que viene en el header
        const tokenLimpio = token.split(" ")[1] || token;
        const verificado = jwt.verify(tokenLimpio, SECRET_KEY);
        req.user = verificado; // Guardamos los datos del usuario para usarlos después
        next(); // ¡Adelante, puedes pasar!
    } catch (error) {
        const err = new Error("Token inválido o expirado");
        err.status = 401;
        return next(err);
    }
};
app.use(express.json());

// RUTA DE PRUEBA (La que ya viste que sí sirve)
app.get('/test', (req, res) => {
    res.send("¡La cocina de Tom Ford está abierta y funcionando!");
});

// RUTA DE FRAGANCIAS (Cópiala tal cual)
app.get('/api/fragrance', (req, res) => {
    console.log("📢 ¡Llegó una petición a /api/fragrance!");
    db.query('SELECT * FROM fragrance', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// RUTA PROTEGIDA PARA CREAR (POST)
app.post('/api/fragrance', verificarToken, (req, res, next) => {
    const { name, product_type, price, stock } = req.body;
    
    const sql = 'INSERT INTO fragrance (name, product_type, price, stock) VALUES (?, ?, ?, ?)';
    db.query(sql, [name, product_type, price, stock], (err, result) => {
        if (err) return next(err);
        res.status(201).json({ 
            message: "✨ Fragancia añadida con éxito", 
            id: result.insertId 
        });
    });
});

// Middleware de Manejo de Errores (Generado con IA y Adaptado)
app.use((err, req, res, next) => {
    // Registramos el error en la consola para el desarrollador
    console.error(`🚨 Error en ${req.method} ${req.url}:`, err.message);

    // Si el error no tiene un código de estado, usamos 500 (Error del servidor)
    const statusCode = err.status || 500;

    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message: err.message || "Algo salió mal en el imperio Tom Ford",
        // En desarrollo, esto nos ayuda a ver dónde falló exactamente
        stack: process.env.NODE_ENV === 'development' ? err.stack : {}
    });
});




const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor en puerto ${PORT}`);
});

app.get('/api/fragrance', (req, res) => {
    console.log("📢 ¡Alguien pidió una fragancia!"); // Esto debe salir en tu terminal
    const sql = 'SELECT * FROM fragrance';
    db.query(sql, (err, results) => {
        if (err) {
            console.log("❌ Error en la query:", err.message);
            return res.status(500).json(err);
        }
        console.log("✅ Datos encontrados:", results.length);
        res.json(results);
    });
});

// RUTA DE LOGIN (Adaptada a tu tabla real)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    // Buscamos al usuario por email y password
    const sql = 'SELECT id, fullname, email, role FROM users WHERE email = ? AND password = ?';
    
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ message: "Error en el servidor" });

        if (results.length > 0) {
            const user = results[0]; // Aquí ya tenemos id, fullname, email y role

            // Creamos el TOKEN incluyendo el ROL (útil para proteger rutas de admin después)
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role }, 
                SECRET_KEY, 
                { expiresIn: '2h' }
            );

            res.json({
                message: `¡Bienvenido al imperio, ${user.fullname}!`,
                token: token
            });
        } else {
            res.status(401).json({ message: "Credenciales inválidas" });
        }
    });
});

app.post('/api/login', async (req, res, next) => {
    const { email, password } = req.body;

    try {
        const sql = 'SELECT * FROM users WHERE email = ?';
        db.query(sql, [email], async (err, results) => {
            if (err) return next(err); // Pasa el error al middleware

            if (results.length > 0) {
                const user = results[0];
                
                // Comparamos la contraseña (funciona con bcrypt o texto plano si lo ajustamos)
                // Por ahora, como hiciste el UPDATE a '123456', compararemos directo:
                if (password === user.password) { 
                    const token = jwt.sign(
                        { id: user.id, email: user.email, role: user.role }, 
                        SECRET_KEY, 
                        { expiresIn: '2h' }
                    );
                    return res.json({ message: `Bienvenido ${user.fullname}`, token });
                } else {
                    const error = new Error("Contraseña incorrecta");
                    error.status = 401;
                    return next(error);
                }
            } else {
                const error = new Error("Usuario no encontrado");
                error.status = 404;
                return next(error);
            }
        });
    } catch (error) {
        next(error);
    }
});

// Este es el middleware de manejo de errores que pide tu rúbrica
app.use((err, req, res, next) => {
    console.error("🚨 Error capturado por el Middleware:", err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Error interno del servidor"
    });
});