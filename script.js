const apiKey = "342ebe001322c3b4e86ed5f0ccefe425"; // your key
let units = "metric";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let forecastData = [];

function toggleUnits() {
  units = units === "metric" ? "imperial" : "metric";
  const city = document.getElementById("city").value;
  if (city) getWeather();
  else getLocationWeather();
}

async function getWeather() {
  const city = document.getElementById("city").value;
  if (!city) return;
  fetchWeatherData(`q=${city}`);
}

function getLocationWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        fetchWeatherData(`lat=${lat}&lon=${lon}`);
      },
      () => {
        document.getElementById("weather").innerHTML = "<p>Location access denied.</p>";
      }
    );
  }
}

async function fetchWeatherData(query) {
  // Current weather
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?${query}&appid=${apiKey}&units=${units}`;
  const currentResponse = await fetch(currentUrl);
  const currentData = await currentResponse.json();

  if (currentData.cod !== 200) {
    document.getElementById("weather").innerHTML = "<p>City not found!</p>";
    return;
  }

  const iconCode = currentData.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  document.getElementById("weather").innerHTML = `
    <h2>${currentData.name}, ${currentData.sys.country}</h2>
    <img src="${iconUrl}" alt="${currentData.weather[0].description}">
    <p>🌡️ Temp: ${currentData.main.temp} ${units === "metric" ? "°C" : "°F"}</p>
    <p>💧 Humidity: ${currentData.main.humidity}%</p>
    <p>🌬️ Wind: ${currentData.wind.speed} ${units === "metric" ? "m/s" : "mph"}</p>
    <p>☁️ Condition: ${currentData.weather[0].description}</p>
    <button onclick="addFavorite('${currentData.name}')">⭐ Add to Favorites</button>
  `;

  setBackground(currentData.weather[0].main);

  // Forecast (fixed line!)
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?${query}&appid=${apiKey}&units=${units}`;
  const forecastResponse = await fetch(forecastUrl);
  const forecastJson = await forecastResponse.json();

  forecastData = forecastJson.list.filter(item => item.dt_txt.includes("12:00:00"));

  const forecastContainer = document.getElementById("forecast");
  forecastContainer.innerHTML = "";

  forecastData.forEach((day, index) => {
    const date = new Date(day.dt_txt);
    const iconCode = day.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    forecastContainer.innerHTML += `
      <div class="day" onclick="showDetails(${index})">
        <h3>${date.toDateString()}</h3>
        <img src="${iconUrl}" alt="${day.weather[0].description}">
        <p>🌡️ ${day.main.temp} ${units === "metric" ? "°C" : "°F"}</p>
        <p>${day.weather[0].description}</p>
      </div>
    `;
  });

  renderFavorites();
}

function showDetails(index) {
  const day = forecastData[index];
  const date = new Date(day.dt_txt);
  const iconCode = day.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  document.getElementById("details").innerHTML = `
    <h2>Details for ${date.toDateString()}</h2>
    <img src="${iconUrl}" alt="${day.weather[0].description}">
    <p>🌡️ Temp: ${day.main.temp} ${units === "metric" ? "°C" : "°F"}</p>
    <p>🌡️ Min: ${day.main.temp_min} / Max: ${day.main.temp_max}</p>
    <p>Feels Like: ${day.main.feels_like}</p>
    <p>💧 Humidity: ${day.main.humidity}%</p>
    <p>🌬️ Wind: ${day.wind.speed} ${units === "metric" ? "m/s" : "mph"}</p>
    <p>☁️ Condition: ${day.weather[0].description}</p>
  `;
}

function setBackground(condition) {
  let imageUrl;
  switch (condition.toLowerCase()) {
    case "clear":
      imageUrl = "url('https://images.unsplash.com/photo-1501973801540-537f08ccae7b?auto=format&fit=crop&w=1600&q=80')";
      break;
    case "clouds":
      imageUrl = "url('https://images.unsplash.com/photo-1501630834273-4b5604d2ee31?auto=format&fit=crop&w=1600&q=80')";
      break;
    case "rain":
      imageUrl = "url('https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1600&q=80')";
      document.getElementById("rain").style.opacity = 0.5;
      document.getElementById("snow").style.opacity = 0;
      break;
    case "snow":
      imageUrl = "url('https://images.unsplash.com/photo-1608889175151-7d9f7a2c9f9f?auto=format&fit=crop&w=1600&q=80')";
      document.getElementById("snow").style.opacity = 0.5;
      document.getElementById("rain").style.opacity = 0;
      break;
    default:
      imageUrl = "url('https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1600&q=80')";
      document.getElementById("rain").style.opacity = 0;
      document.getElementById("snow").style.opacity = 0;
  }

  document.body.style.backgroundImage = imageUrl;
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundPosition = "center";
  document.body.style.backgroundRepeat = "no-repeat";
  document.body.style.backgroundBlendMode = "overlay";
  document.body.style.backgroundColor = "rgba(0,0,0,0.4)";
}

function addFavorite(city) {
  if (!favorites.includes(city)) {
    favorites.push(city);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
}

function renderFavorites() {
  const favDiv = document.getElementById("favorites");
  favDiv.innerHTML = "<h3>⭐ Favorites</h3>";
  favorites.forEach(city => {
    favDiv.innerHTML += `<button onclick="fetchWeatherData('q=${city}')">${city}</button>`;
  });
}

window.onload = getLocationWeather;

