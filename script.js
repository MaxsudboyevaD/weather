
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const weather = document.getElementById("weather");
const city = document.getElementById("city");
const icon = document.getElementById("icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const message = document.getElementById("message");

// Ob-havo kodlarini aniqlash
function getWeatherInfo(code) {

    const weatherData = {
        0: ["☀️", "Ochiq havo"],
        1: ["🌤️", "Asosan ochiq"],
        2: ["⛅", "Qisman bulutli"],
        3: ["☁️", "Bulutli"],
        45: ["🌫️", "Tuman"],
        48: ["🌫️", "Qirovli tuman"],
        51: ["🌦️", "Yengil yomg'ir"],
        53: ["🌦️", "Yomg'ir"],
        55: ["🌧️", "Kuchli yomg'ir"],
        61: ["🌧️", "Yengil yomg'ir"],
        63: ["🌧️", "Yomg'ir"],
        65: ["🌧️", "Kuchli yomg'ir"],
        71: ["🌨️", "Yengil qor"],
        73: ["❄️", "Qor"],
        75: ["❄️", "Kuchli qor"],
        80: ["🌦️", "Jala"],
        81: ["🌧️", "Kuchli jala"],
        82: ["⛈️", "Juda kuchli jala"],
        95: ["⛈️", "Momaqaldiroq"]
    };

    return weatherData[code] || ["🌡️", "Ob-havo ma'lumoti"];
}

// Ob-havoni qidirish
async function getWeather() {

    const cityName = cityInput.value.trim();

    if (cityName === "") {
        message.textContent = "Shahar nomini kiriting!";
        weather.style.display = "none";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Kutilmoqda...";
    message.textContent = "Ob-havo yuklanmoqda...";
    weather.style.display = "none";

    try {

        // Shahar koordinatalarini topamiz
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=uz&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Shaharni qidirishda xatolik!");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Bunday shahar topilmadi!");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Ob-havo ma'lumotlarini olamiz
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const response = await fetch(weatherUrl);

        if (!response.ok) {
            throw new Error("Ob-havo ma'lumotini olishda xatolik!");
        }

        const data = await response.json();

        const current = data.current;

        // Ob-havo holatini aniqlaymiz
        const info = getWeatherInfo(current.weather_code);

        // Natijalarni ekranga chiqaramiz
        city.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        icon.textContent = info[0];

        description.textContent = info[1];

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        weather.style.display = "block";

        message.textContent =
            "Ob-havo muvaffaqiyatli topildi!";

    } catch (error) {

        message.textContent = error.message;
        weather.style.display = "none";

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Qidirish";

    }
}

// Tugma bosilganda
searchBtn.addEventListener("click", getWeather);

// Enter bosilganda ham qidirish
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
