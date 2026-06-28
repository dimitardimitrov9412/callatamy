require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();

const serviceRoutes = require('./routes/serviceRoutes');
const refuelingRoutes = require('./routes/refuelingRoutes');
const reminderRoutes = require('./routes/reminderRoutes');

// 1. MIDDLEWARES
app.use(cors({
    origin: "http://localhost:5173", 
    methods: ["GET", "POST", "PUT", "DELETE"]
}));
app.use(express.json());

// 2. ИМПОРТ НА МАРШРУТИ (ROUTES)
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');

// 3. РАЗПРЕДЕЛЕНИЕ НА ТРАФИКА
app.use('/api/auth', authRoutes);       // Всичко започващо с /api/auth отива в authRoutes
app.use('/api/vehicles', vehicleRoutes);// Всичко започващо с /api/vehicles отива в vehicleRoutes
app.use('/api/admin', adminRoutes);     // Всичко започващо с /api/admin отива в adminRoutes
app.use('/api/refuelings', refuelingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/users', userRoutes);

// Основен тестов маршрут
app.get('/', (req, res) => {
    res.json({ message: "Добре дошли в API-то на CallataMy – Vehicle Management!" });
});

// 4. WEBSOCKETS (Скелет за бъдещо развитие)
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});
// io.on('connection', ... ); 

// 5. БАЗА ДАННИ И СТАРТ НА СЪРВЪРА
const PORT = 5000;
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ Успешно свързване с MongoDB Atlas в облака!");
        server.listen(PORT, () => {
            console.log(`🚀 Сървърът работи чисто и подредено на порт ${PORT}`);
        });
    })
    .catch(err => {
        console.error("❌ Грешка при връзката с MongoDB:", err);
    });