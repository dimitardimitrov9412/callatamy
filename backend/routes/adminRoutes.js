const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyAdmin } = require('../middleware/authMiddleware');
const Vehicle = require('../models/Vehicle');

// Слагаме защитата verifyAdmin за всички маршрути тук
router.use(verifyAdmin);

router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка на сървъра." });
    }
});

router.delete('/users/:id', async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) {
            return res.status(404).json({ success: false, message: "Потребителят не е намерен!" });
        }
        res.status(200).json({ success: true, message: "Потребителят е изтрит успешно." });
    } catch (error) {
        res.status(500).json({ success: false, message: "Грешка при изтриване на потребителя." });
    }
});

// Редактиране на потребител от админ (PUT /api/admin/users/:id)
router.put('/users/:id', async (req, res) => {
    try {
        const { firstName, lastName, email, role, isVerified } = req.body;

        // 1. Проверка дали имейлът не се използва вече от ДРУГ потребител
        if (email) {
            const emailExists = await User.findOne({ email });
            // Ако намерим такъв имейл, но ID-то му е различно от това, което редактираме
            if (emailExists && emailExists._id.toString() !== req.params.id) {
                return res.status(400).json({
                    success: false,
                    message: "Този имейл вече е зает от друг потребител!"
                });
            }
        }

        // 2. Намираме потребителя по ID и го обновяваме
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            {
                firstName,
                lastName, // Добавям и фамилията, за да е пълно името
                email,
                role,
                isVerified
            },
            {
                new: true, // Връща новия (вече обновен) документ, а не стария
                runValidators: true // Проверява дали данните отговарят на Mongoose схемата ти
            }
        ).select('-password'); // Изключваме паролата от отговора за сигурност

        // 3. Ако потребителят не съществува
        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "Потребителят не е намерен!" });
        }

        // 4. Успешен отговор
        res.status(200).json({
            success: true,
            message: "Данните са обновени успешно!",
            data: updatedUser
        });

    } catch (error) {
        console.error("Грешка при редакция:", error);
        res.status(500).json({ success: false, message: "Грешка на сървъра при обновяване." });
    }


    // ==========================================

});

// УПРАВЛЕНИЕ НА АВТОМОБИЛИ (АДМИН)
// ==========================================

// 1. Взимане на ВСИЧКИ коли в системата (GET /api/admin/vehicles)
router.get("/vehicles", async (req, res) => {
    try {
        const vehicles = await Vehicle.find()
            .populate("ownerId", "firstName lastName email");

        const data = vehicles.map(v => ({
            _id: v._id,
            make: v.make,
            model: v.model,
            year: v.year,
            plate: v.plate,

            owner: v.ownerId ? {
                id: v.ownerId._id,
                firstName: v.ownerId.firstName,
                lastName: v.ownerId.lastName,
                email: v.ownerId.email
            } : null
        }));

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Грешка при извличане на колите:", error);
        res.status(500).json({
            success: false,
            message: "Грешка на сървъра при извличане на автомобилите."
        });
    }
});

// 2. Редактиране на конкретна кола (PUT /api/admin/vehicles/:id)
router.put('/vehicles/:id', async (req, res) => {
    try {
        const { make, model, year, plate } = req.body;

        const updatedVehicle = await Vehicle.findByIdAndUpdate(
            req.params.id,
            { make, model, year: Number(year), plate },
            { new: true, runValidators: true }
        ).populate('ownerId', 'firstName lastName email');

        if (!updatedVehicle) {
            return res.status(404).json({ success: false, message: "Автомобилът не е намерен!" });
        }

        res.status(200).json({
            success: true,
            message: "Автомобилът е обновен успешно!",
            data: updatedVehicle
        });
    } catch (error) {
        console.error("Грешка при редакция на кола:", error);
        res.status(500).json({ success: false, message: "Грешка при обновяване на автомобила." });
    }
});

// 3. Изтриване на конкретна кола (DELETE /api/admin/vehicles/:id)
router.delete('/vehicles/:id', async (req, res) => {
    try {
        const deletedVehicle = await Vehicle.findByIdAndDelete(req.params.id);

        if (!deletedVehicle) {
            return res.status(404).json({ success: false, message: "Автомобилът не е намерен!" });
        }

        res.status(200).json({
            success: true,
            message: "Автомобилът е изтрит успешно."
        });
    } catch (error) {
        console.error("Грешка при изтриване на кола:", error);
        res.status(500).json({ success: false, message: "Грешка при изтриване на автомобила." });
    }
});

module.exports = router