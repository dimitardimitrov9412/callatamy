const jwt = require('jsonwebtoken');

// 1. СТАНДАРТНА ЗАЩИТА: За обикновени потребители (проверява само дали са логнати)
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Отказан достъп. Липсва токен!" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decodedUser) => {
        if (err) return res.status(403).json({ message: "Невалиден или изтекъл токен!" });
        
        req.user = decodedUser; // Закачаме дешифрираните данни (id, email, role)
        next(); // Пускаме заявката напред
    });
};

// 2. АДМИНСКА ЗАЩИТА: Проверява дали потребителят е Admin
const verifyAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            success: false, 
            message: "Отказ: Липсва токен за идентификация!" 
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== 'Admin') {
            return res.status(403).json({ 
                success: false, 
                message: "Достъп отказан! Изискват се администраторски права." 
            });
        }

        req.user = decoded;
        next(); 
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: "Невалиден или изтекъл токен! Моля, влезте отново." 
        });
    }
};

// Сега вече и двете функции съществуват и се експортират коректно!
module.exports = { verifyToken, verifyAdmin };