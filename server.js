require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/rates', async (req, res) => {
    try {
        const apiKey = process.env.FREE_CURRENCY_API_KEY;
        const response = await axios.get(`https://api.freecurrencyapi.com/v1/latest?apikey=${apiKey}`);
        
        if (response.data) {
            res.json(response.data);
        } else {
            throw new Error("API Error");
        }
    } catch (error) {
        console.log("Cargando datos de respaldo...");
        res.json({
            data: {
                "DOP": 59.30, "USD": 1, "EUR": 0.92, "GBP": 0.79, 
                "JPY": 151.60, "CAD": 1.36, "CHF": 0.91, "MXN": 16.70,
                "BRL": 5.05, "CNY": 7.23, "AUD": 1.53, "COP": 3850, "CLP": 940
            }
        });
    }
});

app.listen(PORT, () => {
    console.log(`>>> NUCLEO ACTIVO EN: http://localhost:${PORT}`);
});