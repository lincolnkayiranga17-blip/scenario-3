const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

/* CREATE Car */
app.post('/cars', (req, res) => {
    const { PlateNumber, CarType, CarSize, DriverName, PhoneNumber } = req.body;
    db.query(
        'INSERT INTO Car VALUES (?, ?, ?, ?, ?)',
        [PlateNumber, CarType, CarSize, DriverName, PhoneNumber],
        (err, result) => {
            if (err) res.send(err);
            else res.send('Car Added');
        }
    );
});

/* LIST Cars */
app.get('/cars', (req, res) => {
    db.query('SELECT * FROM Car', (err, result) => {
        if (err) res.send(err);
        else res.json(result);
    });
});

/* UPDATE Car */
app.put('/cars/:PlateNumber', (req, res) => {
    const { CarType, CarSize, DriverName, PhoneNumber } = req.body;
    db.query(
        `
        UPDATE Car
        SET CarType = ?, CarSize = ?, DriverName = ?, PhoneNumber = ?
        WHERE PlateNumber = ?
        `,
        [CarType, CarSize, DriverName, PhoneNumber, req.params.PlateNumber],
        (err, result) => {
            if (err) res.send(err);
            else res.send('Car Updated');
        }
    );
});

/* DELETE Car */
app.delete('/cars/:PlateNumber', (req, res) => {
    db.query(
        'DELETE FROM Car WHERE PlateNumber = ?',
        [req.params.PlateNumber],
        (err, result) => {
            if (err) res.send(err);
            else res.send('Car Deleted');
        }
    );
});

/* JOIN Example */
app.get('/service-details', (req, res) => {
    const sql = `
    SELECT Car.PlateNumber, DriverName, PackageName, PackagePrice, ServiceDate, AmountPaid
    FROM ServicePackage
    INNER JOIN Car ON ServicePackage.PlateNumber = Car.PlateNumber
    INNER JOIN Package ON ServicePackage.PackageNumber = Package.PackageNumber
    INNER JOIN Payment ON ServicePackage.RecordNumber = Payment.RecordNumber
    `;
    
    db.query(sql, (err, result) => {
        if (err) res.send(err);
        else res.json(result);
    });
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
