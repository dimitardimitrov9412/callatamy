const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    type: {
        type: String,
        enum: ['Винетка', 'Гражданска отговорност', 'Технически преглед', 'Смяна на масло', 'Смяна на гуми', 'Друго'],
        required: true
    },
    dueDate: {
        type: Date,
        default: null
    },
    dueOdometer: {
        type: Number,
        default: null
    },
    isActive: {
        type: Boolean,
        default: true 
    }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);