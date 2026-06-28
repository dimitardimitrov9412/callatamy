const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true }, // ДОБАВЯМЕ ГО ТУК
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'Vehicle Owner' }, // Променяме дефолтната роля по твое изискване
    createdAt: { type: Date, default: Date.now },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String }
});

module.exports = mongoose.model('User', userSchema);