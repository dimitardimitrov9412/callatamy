const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    serviceType: {
        type: String,
        required: [true, 'Моля, въведете вид на ремонта/обслужването']
    },
    description: {
        type: String,
        default: ''
    },
    price: {
        type: Number,
        required: [true, 'Моля, въведете цена на ремонта']
    },
    odometer: {
        type: Number,
        default: null 
    }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);