const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');

// Конфигурация на имейл транспортера
const transporter = nodemailer.createTransport({
    host: "smtp.abv.bg", // Или Mailtrap, както се разбрахме по-горе
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// 1. РЕГИСТРАЦИЯ
router.post('/register', async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ success: false, message: "Всички полета са задължителни!" });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: "Този имейл вече е регистриран!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const token = crypto.randomBytes(32).toString("hex");

        const newUser = new User({
            firstName, lastName, email,
            password: hashedPassword,
            role: "Vehicle Owner",
            isVerified: false,
            verificationToken: token
        });

        await newUser.save();
        res.status(201).json({ success: true, message: "Регистрацията е успешна! Проверете имейла си." });

        // Пращане на мейл
        setImmediate(async () => {
            try {
                await transporter.sendMail({
                    from: `"CallataMy" <${process.env.EMAIL_USER}>`,
                    to: email,
                    subject: "Потвърдете регистрацията си",
                    html: `<h3>Здравей, ${firstName}!</h3><a href="http://localhost:5173/confirmation?token=${token}">ПОТВЪРДИ РЕГИСТРАЦИЯТА</a>`
                });
            } catch (err) { console.error("Mail error:", err); }
        });

    } catch (error) { res.status(500).json({ success: false, message: "Грешка при регистрация." }); }
});

// 2. ВЕРИФИКАЦИЯ НА ИМЕЙЛ
router.get('/verify', async (req, res) => {
    try {
        const { token } = req.query;
        if (!token) return res.status(400).json({ success: false, message: "Липсва токен." });

        const user = await User.findOne({ verificationToken: token });
        if (!user) return res.status(400).json({ success: false, message: "Невалиден или изтекъл токен." });

        user.isVerified = true;
        user.verificationToken = null;
        await user.save();

        res.status(200).json({ success: true, message: "Имейлът е потвърден успешно!" });
    } catch (error) { res.status(500).json({ success: false, message: "Грешка на сървъра." }); }
});

// 3. ЛОГИН
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Грешен имейл или парола!" });
        }

        if(!user.isVerified){
            return res.status(403).json({ success: false, message: "Моля, потвърдете вашия имейл." });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ success: true, token, message: `Добре дошли, ${user.firstName}!` });
    } catch (error) { res.status(500).json({ success: false, message: "Грешка при вход." }); }
});

module.exports = router;