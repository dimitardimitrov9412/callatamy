const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const Vehicle = require('../models/Vehicle');
const { verifyToken } = require('../middleware/authMiddleware');

// =======================================================
// 1. ДОБАВЯНЕ НА НОВ РЕМОНТ / ОБСЛУЖВАНЕ (POST /api/services)
// =======================================================
router.post('/', verifyToken, async (req, res) => {
    try {
        const { vehicleId, serviceType, description, price, odometer, date } = req.body;

        // 1. Проверяваме дали колата съществува
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: "Автомобилът не е намерен!" });
        }

        // 2. Проверяваме дали колата е на логнатия потребител
        if (vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате права за този автомобил!" });
        }

        // 3. Създаваме записа за ремонт
        const newService = new Service({
            vehicleId,
            serviceType,
            description: description || '',
            price,
            odometer: odometer || null,
            date: date || Date.now()
        });

        await newService.save();

        res.status(201).json({ 
            success: true, 
            message: "Ремонтът е добавен успешно!", 
            data: newService 
        });

    } catch (error) {
        console.error("Грешка при добавяне на ремонт:", error);
        res.status(500).json({ success: false, message: "Грешка на сървъра при добавяне на сервизна история." });
    }
});

// =======================================================
// 2. ВЗИМАНЕ НА СЕРВИЗНАТА ИСТОРИЯ ЗА КОЛА (GET /api/services/vehicle/:vehicleId)
// =======================================================
router.get('/vehicle/:vehicleId', verifyToken, async (req, res) => {
    try {
        // Проверяваме дали колата е на този потребител
        const vehicle = await Vehicle.findById(req.params.vehicleId);
        if (!vehicle || vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате достъп до тези данни!" });
        }

        // Взимаме всички ремонти, сортирани от най-новите към най-старите
        const history = await Service.find({ vehicleId: req.params.vehicleId }).sort({ date: -1 });

        res.status(200).json({ success: true, data: history });
    } catch (error) {
        console.error("Грешка при извличане на ремонти:", error);
        res.status(500).json({ success: false, message: "Грешка при извличане на сервизната история." });
    }
});

// =======================================================
// 3. ИЗТРИВАНЕ НА ЗАПИС ЗА РЕМОНТ (DELETE /api/services/:id)
// =======================================================
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const serviceRecord = await Service.findById(req.params.id);
        if (!serviceRecord) {
            return res.status(404).json({ success: false, message: "Записът не е намерен!" });
        }

        // Проверяваме собствеността на колата през записа за ремонт
        const vehicle = await Vehicle.findById(serviceRecord.vehicleId);
        if (vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: "Нямате права за това действие!" });
        }

        await Service.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Записът за ремонт е изтрит успешно." });
    } catch (error) {
        console.error("Грешка при изтриване на ремонт:", error);
        res.status(500).json({ success: false, message: "Грешка при изтриване на записа." });
    }
});

module.exports = router;