const API_KEY = "fc0758b5f2b3438565e0f3541c75e9d6";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeBtn = document.getElementById("themeBtn");

const city = document.getElementById("city");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const icon = document.getElementById("icon");

const loading = document.getElementById("loading");
const error = document.getElementById("error");
const forecast = document.getElementById("forecast");
const historyList = document.getElementById("historyList");

/* Search Button */
searchBtn.addEventListener("click", () => {
    const cityName = cityInput.value.trim();

    if(cityName){
        getWeather(cityName);
    }
});

/* Enter Key Search */
cityInput.addEventListener("keypress", (e) => {
    if(e.key === "Enter"){
        const cityName = cityInput.value.trim();

        if(cityName){
            getWeather(cityName);
        }
    }
});

/* Dark Mode */
themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){
        themeBtn.textContent = "☀️";
    }else{
        themeBtn.textContent = "🌙";
    }
});

/* Weather Search */
async function getWeather(cityName){

    loading.style.display = "block";
    error.textContent = "";

    try{

        const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
        );

        if(!response.ok){
            throw new Error("City not found");
        }

        const data = await response.json();

        displayWeather(data);

        saveHistory(cityName);

        getForecast(cityName);

        changeBackground(data.weather[0].main);

    }catch(err){

        error.textContent = "City not found!";

    }

    loading.style.display = "none";
}

/* Display Weather */
function displayWeather(data){

    city.textContent = data.name;

    temp.textContent =
    `${Math.round(data.main.temp)}°C`;

    condition.textContent =
    data.weather[0].main;

    humidity.textContent =
    `Humidity: ${data.main.humidity}%`;

    wind.textContent =
    `Wind: ${data.wind.speed} m/s`;

    icon.src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

/* Forecast */
async function getForecast(cityName){

    try{

        const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        forecast.innerHTML = "";

        for(let i = 0; i < data.list.length; i += 8){

            const item = data.list[i];

            forecast.innerHTML += `
            <div class="forecast-card">
                <p>${item.dt_txt.split(" ")[0]}</p>

                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">

                <h4>${Math.round(item.main.temp)}°C</h4>
            </div>
            `;
        }

    }catch(error){
        console.log(error);
    }
}

/* Search History */
function saveHistory(cityName){

    let history =
    JSON.parse(localStorage.getItem("weatherHistory"))
    || [];

    if(!history.includes(cityName)){
        history.unshift(cityName);
    }

    history = history.slice(0,5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(history)
    );

    renderHistory();
}

function renderHistory(){

    let history =
    JSON.parse(localStorage.getItem("weatherHistory"))
    || [];

    historyList.innerHTML = "";

    history.forEach(cityName => {

        const li =
        document.createElement("li");

        li.textContent = cityName;

        li.addEventListener("click", () => {
            getWeather(cityName);
        });

        historyList.appendChild(li);
    });
}

/* Current Location */
locationBtn.addEventListener("click", () => {

    if(navigator.geolocation){

        navigator.geolocation.getCurrentPosition(
        async(position) => {

            const lat =
            position.coords.latitude;

            const lon =
            position.coords.longitude;

            try{

                loading.style.display = "block";

                const response =
                await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                );

                const data =
                await response.json();

                displayWeather(data);

                changeBackground(
                    data.weather[0].main
                );

            }catch(error){

                error.textContent =
                "Unable to get location.";

            }

            loading.style.display = "none";
        });

    }
});

/* Dynamic Background */
function changeBackground(weather){

    if(weather === "Clear"){

        document.body.style.background =
        "linear-gradient(135deg,#f6d365,#fda085)";

    }
    else if(weather === "Clouds"){

        document.body.style.background =
        "linear-gradient(135deg,#bdc3c7,#2c3e50)";

    }
    else if(weather === "Rain"){

        document.body.style.background =
        "linear-gradient(135deg,#4b79a1,#283e51)";

    }
    else if(weather === "Snow"){

        document.body.style.background =
        "linear-gradient(135deg,#E6DADA,#274046)";

    }
    else{

        document.body.style.background =
        "linear-gradient(135deg,#74ebd5,#ACB6E5)";
    }
}

/* Load History on Start */
renderHistory();

/* Default City */
getWeather("Vadodara");