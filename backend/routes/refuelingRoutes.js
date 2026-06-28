const express = require('express');
const router = express.Router();
const Refueling = require('../models/Refueling');
const Vehicle = require('../models/Vehicle');
const { verifyToken } = require('../middleware/authMiddleware');

// =======================================================
// 1. ДОБАВЯНЕ НА НОВО ЗАРЕЖДАНЕ (POST /api/refuelings)
// =======================================================
router.post('/', verifyToken, async (req, res) => {
    try {
        const { vehicleId, liters, totalPrice, odometer, date } = req.body;

        // Проверяваме дали колата съществува и дали принадлежи на логнатия потребител
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: "Автомобилът не е намерен!" });
        }

        if (vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате права за този автомобил!" });
        }

        // --- ЛОГИКА ЗА АВТОМАТИЧЕН СРЕДЕН РАЗХОД ---
        let averageConsumption = null;

        const lastRefueling = await Refueling.findOne({ vehicleId }).sort({ odometer: -1 });

        if (lastRefueling) {
            // Проверка за грешка във въвеждането (новите км не могат да бъдат по-малко от старите)
            if (odometer <= lastRefueling.odometer) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Новите километри трябва да бъдат повече от предишните (${lastRefueling.odometer} км)!` 
                });
            }

            const distance = odometer - lastRefueling.odometer; // Изминати км от последното зареждане
            averageConsumption = ((liters / distance) * 100).toFixed(2); // Формула за разход, закръглена до 2 знака
        }
        // -------------------------------------------

        // Създаваме новото зареждане
        const newRefueling = new Refueling({
            vehicleId,
            liters,
            totalPrice,
            odometer,
            date: date || Date.now(),
            averageConsumption
        });

        await newRefueling.save();

        res.status(201).json({ 
            success: true, 
            message: "Зареждането е добавено успешно!", 
            data: newRefueling 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Грешка на сървъра при добавяне на зареждане." });
    }
});

// =======================================================
// 2. ВЗИМАНЕ НА ИСТОРИЯТА ЗА КОНКРЕТНА КОЛА (GET /api/refuelings/vehicle/:vehicleId)
// =======================================================
router.get('/vehicle/:vehicleId', verifyToken, async (req, res) => {
    try {
        // Проверяваме дали колата е на този потребител
        const vehicle = await Vehicle.findById(req.params.vehicleId);
        if (!vehicle || vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате достъп до тези данни!" });
        }

        // Взимаме всички зареждания за колата, сортирани от най-новите към най-старите
        const history = await Refueling.find({ vehicleId: req.params.vehicleId }).sort({ date: -1 });

        res.status(200).json({ success: true, data: history });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка при извличане на историята." });
    }
});

// =======================================================
// 3. ИЗТРИВАНЕ НА ЗАРЕЖДАНЕ (DELETE /api/refuelings/:id)
// =======================================================
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const refueling = await Refueling.findById(req.id || req.params.id);
        if (!refueling) {
            return res.status(404).json({ success: false, message: "Зареждането не е намерено!" });
        }

        // Проверка дали колата е на логнатия потребител
        const vehicle = await Vehicle.findById(refueling.vehicleId);
        if (vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате права!" });
        }

        await Refueling.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Зареждането е изтрито." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка при изтриване." });
    }
});

module.exports = router;