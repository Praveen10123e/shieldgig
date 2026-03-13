const axios = require('axios');

const calculateRisk = async (req, res) => {

    try {

        const city = "Chennai";

        const latitude = 13.0827;
        const longitude = 80.2707;

        let temperature = 32;
        let rainfall = 0;
        let aqi = 65;

        try {
            /* -------- Fetch Weather Data -------- */
            const weatherRes = await axios.get(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric`
            );
            temperature = weatherRes.data.main.temp;
            rainfall = weatherRes.data.rain?.['1h'] || 0;

            /* -------- Fetch Air Quality -------- */
            const aqiRes = await axios.get(
                `https://api.openweathermap.org/data/2.5/air_pollution?lat=${latitude}&lon=${longitude}&appid=${process.env.OPENWEATHER_API_KEY}`
            );
            aqi = aqiRes.data.list[0].main.aqi * 50;
        } catch (apiError) {
            console.warn("OpenWeather API failed, using mock weather data:", apiError.message);
        }


        /* -------- Send to AI Engine -------- */

        const aiResponse = await axios.post(
            "http://127.0.0.1:8000/predict-risk",
            {
                city: city,
                latitude: latitude,
                longitude: longitude,
                platform: "Swiggy",
                rainfall: rainfall,
                aqi: aqi,
                temperature: temperature,
                traffic_disruption: 0
            }
        );


        res.json({

            weather: {
                city,
                rainfall,
                temperature,
                aqi
            },

            risk: aiResponse.data

        });


    } catch (error) {

        console.error("Risk Engine Error:", error.message);

        res.status(500).json({
            error: "Failed to calculate risk"
        });

    }

};

module.exports = { calculateRisk };
