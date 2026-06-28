const express = require('express');
const router = express.Router();
const Reminder = require('../models/Reminder');
const Vehicle = require('../models/Vehicle');
const { verifyToken } = require('../middleware/authMiddleware');

// =======================================================
// 1. СПЕЦИАЛЕН ЕНДПОЙНТ: ВЗИМАНЕ НА ВСИЧКИ СПЕШНИ ИЗВЕСТИЯ
//    (GET /api/reminders/alerts) - за банера най-горе
// =======================================================
router.get('/alerts', verifyToken, async (req, res) => {
    try {
        // 1. Намираме всички коли на този потребител
        const userVehicles = await Vehicle.find({ ownerId: req.user.id });
        const vehicleIds = userVehicles.map(v => v._id);

        // 2. Изчисляваме датата след 14 дни
        const fourteenDaysLater = new Date();
        fourteenDaysLater.setDate(fourteenDaysLater.getDate() + 14);

        // 3. Търсим активни напомняния, които изтичат в рамките на 14 дни (или вече са изтекли)
        //    или са напомняния за километри (масло/гуми), за да ги проверим във фронтенда
        const urgentReminders = await Reminder.find({
            vehicleId: { $in: vehicleIds },
            isActive: true,
            $or: [
                { dueDate: { $lte: fourteenDaysLater } }, // Срокът е до 14 дни или е минал
                { dueOdometer: { $ne: null } }           // Напомняния по километри
            ]
        }).populate('vehicleId', 'make model plate'); // Закачаме инфо за колата

        res.status(200).json({ success: true, data: urgentReminders });
    } catch (error) {
        console.error("Грешка при извличане на известия:", error);
        res.status(500).json({ success: false, message: "Грешка при извличане на известията." });
    }
});

// =======================================================
// 2. ДОБАВЯНЕ НА НАПОМНЯНЕ (POST /api/reminders)
// =======================================================
router.post('/', verifyToken, async (req, res) => {
    try {
        const { vehicleId, type, dueDate, dueOdometer } = req.body;

        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle || vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате права за тази кола!" });
        }

        const newReminder = new Reminder({
            vehicleId,
            type,
            dueDate: dueDate || null,
            dueOdometer: dueOdometer || null
        });

        await newReminder.save();
        res.status(201).json({ success: true, message: "Напомнянето е създадено!", data: newReminder });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка при създаване на напомняне." });
    }
});

// =======================================================
// 3. ВЗИМАНЕ НА ВСИЧКИ НАПОМНЯНИЯ ЗА КОНКРЕТНА КОЛА (GET /api/reminders/vehicle/:vehicleId)
// =======================================================
router.get('/vehicle/:vehicleId', verifyToken, async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.vehicleId);
        if (!vehicle || vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате достъп!" });
        }

        const reminders = await Reminder.find({ vehicleId: req.params.vehicleId }).sort({ dueDate: 1 });
        res.status(200).json({ success: true, data: reminders });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка при извличане." });
    }
});

// =======================================================
// 4. ТОВА Е ВАЖНО: МАРКИРАНЕ КАТО "ЗАВЪРШЕНО / ОБНОВЕНО" (PUT /api/reminders/:id/toggle)
//    Когато потребителят плати винетката, я правим неактивна или я трием
// =======================================================
router.put('/:id/toggle', verifyToken, async (req, res) => {
    try {
        const reminder = await Reminder.findById(req.params.id);
        if (!reminder) return res.status(404).json({ message: "Не е намерено!" });

        const vehicle = await Vehicle.findById(reminder.vehicleId);
        if (vehicle.ownerId.toString() !== req.user.id) return res.status(403).json({ message: "Нямате права!" });

        reminder.isActive = !reminder.isActive; // Сменяме true към false или обратното
        await reminder.save();

        res.status(200).json({ success: true, message: "Статусът е обновен!", data: reminder });
    } catch (error) {
        res.status(500).json({ message: "Грешка при обновяване." });
    }
});

// =======================================================
// 5. ИЗТРИВАНЕ НА НАПОМНЯНЕ (DELETE /api/reminders/:id)
// =======================================================
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const reminder = await Reminder.findById(req.params.id);
        if (!reminder) return res.status(404).json({ message: "Напомнянето не е намерено!" });

        const vehicle = await Vehicle.findById(reminder.vehicleId);
        if (vehicle.ownerId.toString() !== req.user.id) return res.status(403).json({ message: "Нямате права!" });

        await Reminder.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Напомнянето е изтрито." });
    } catch (error) {
        res.status(500).json({ message: "Грешка при изтриване." });
    }
});

module.exports = router;