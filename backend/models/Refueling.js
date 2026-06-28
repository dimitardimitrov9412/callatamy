const mongoose = require('mongoose');

const refuelingSchema = new mongoose.Schema({
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    liters: {
        type: Number,
        required: [true, 'Моля, въведете количество литри']
    },
    totalPrice: {
        type: Number,
        required: [true, 'Моля, въведете общата цена']
    },
    odometer: {
        type: Number,
        required: [true, 'Моля, въведете текущите километри (километраж)']
    },
    // Полето за среден разход ще го пресмятаме и записваме автоматично
    averageConsumption: {
        type: Number,
        default: null 
    }
}, { timestamps: true });

module.exports = mongoose.model('Refueling', refuelingSchema);