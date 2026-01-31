const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(' ')[1]; // Espera "Bearer TOKEN"
        const decoded = jwt.verify(token, 'SECRET_KEY_TOM_FORD');
        req.userData = decoded;
        next(); // ¡Todo bien! Sigue a la ruta.
    } catch (error) {
        return res.status(401).json({ message: 'No tienes permiso. Token inválido.' });
    }
};