const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vehicle = require('../models/Vehicle'); // Трябва ни за заявката към колите
const { verifyToken } = require('../middleware/authMiddleware'); // Увери се, че пътя е правилен
const bcrypt = require('bcryptjs');

// 1. GET профил (име, имейл и всички негови коли)
router.get('/profile', verifyToken, async (req, res) => {
    try {
        // Взимаме потребителя без паролата
        const user = await User.findById(req.user.id).select('-password');
        
        if (!user) {
            return res.status(404).json({ success: false, message: "Потребителят не е намерен" });
        }

        // Намираме всички автомобили на този потребител
        const vehicles = await Vehicle.find({ ownerId: req.user.id });
        
        // Връщаме обект, съдържащ потребителя и неговите коли
        res.json({ 
            success: true, 
            data: {
                name: `${user.firstName} ${user.lastName}`,
                email: user.email,
                vehicles: vehicles
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Грешка при зареждане на профила" });
    }
});

// 2. PUT промяна на парола
router.put('/change-password', verifyToken, async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    
    try {
        const user = await User.findById(req.user.id);
        
        // Проверка на старата парола
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Грешна стара парола!" });
        }

        // Хеширане и запис на новата
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ success: true, message: "Паролата е променена успешно!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Грешка при смяна на паролата" });
    }
});

module.exports = router;