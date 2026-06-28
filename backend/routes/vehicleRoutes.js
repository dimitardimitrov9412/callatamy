const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { verifyToken } = require('../middleware/authMiddleware'); // Охраната!

// Използваме verifyToken за всички маршрути в този файл
router.use(verifyToken);

router.get('/', async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ ownerId: req.user.id }); // Взимаме id-то директно
        res.json(vehicles);
    } catch (error) { res.status(500).json({ message: "Грешка при извличане." }); }
});

router.get('/:id', async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        
        if (!vehicle) {
            return res.status(404).json({ message: "Не е намерена такава кола!" });
        }
        
        // Проверка на правата - дали колата е на логнатия потребител
        if (vehicle.ownerId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Нямате права за този автомобил!" });
        }

        // Връщаме данните капсулирани в { success: true, data: vehicle },
        // за да съвпаднат точно с това, което CarDetails.jsx очаква (carData.data)
        res.json({ success: true, data: vehicle });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Грешка на сървъра при извличане на детайли за колата." });
    }
});

router.post('/', async (req, res) => {
    try {
        const { make, model, year, plate } = req.body;
        if (!make || !model || !year || !plate) {
            return res.status(400).json({ message: "Всички полета са задължителни!" });
        }

        const newVehicle = new Vehicle({ make, model, year: Number(year), plate, ownerId: req.user.id });
        const savedVehicle = await newVehicle.save();
        res.status(201).json(savedVehicle);
    } catch (error) { res.status(500).json({ message: "Грешка при запис." }); }
});

router.put('/:id', async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) return res.status(404).json({ message: "Не е намерена!" });
        if (vehicle.ownerId.toString() !== req.user.id) return res.status(403).json({ message: "Нямате права!" });

        Object.assign(vehicle, req.body); // Бързо обновяване на данните
        const updatedVehicle = await vehicle.save();
        res.json(updatedVehicle);
    } catch (error) { res.status(500).json({ message: "Грешка при редакция." }); }
});

router.delete('/:id', async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) return res.status(404).json({ message: "Не е намерена!" });
        if (vehicle.ownerId.toString() !== req.user.id) return res.status(403).json({ message: "Нямате права!" });

        await Vehicle.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Изтрита успешно!" });
    } catch (error) { res.status(500).json({ message: "Грешка при изтриване." }); }
});

router.get('/:id/service', (req, res) => {
    const costData = {
        labels: ['Януари', 'Февруари', 'Март', 'Април', 'Май'],
        datasets: [{
            label: `Разходи за гориво за кола ${req.params.id}`,
            data: [120, 150, 110, 180, 140],
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
        }]
    };
    res.json(costData);
});

module.exports = router;