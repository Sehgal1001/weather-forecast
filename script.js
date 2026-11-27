// =====================================================
// WEATHER NOW — OPTIMIZED JAVASCRIPT
// =====================================================

// ---------------- API KEY ----------------
// Replace with your NEW API key after regenerating it.
const apiKey = "5656fdc23b4678ebaf29e81bad4917e2";

const WEATHER_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const SEARCH_DEBOUNCE_DELAY = 500;

// ---------------- ELEMENTS ----------------
const cityInput = document.getElementById("cityInput");
const suggestionsBox = document.getElementById("suggestions");
const weatherResult = document.getElementById("weatherResult");
const forecastResult = document.getElementById("forecastResult");
const loadingSpinner = document.getElementById("loadingSpinner");
const weatherVideo = document.getElementById("weatherVideo");

let suggestions = [];
let activeIndex = -1;
let searchTimeout;
let searchController;
let spinnerCount = 0;

// In-memory cache for faster repeated requests
const memoryCache = new Map();

// =====================================================
// THEME TOGGLE
// =====================================================

document.getElementById("themeToggle").addEventListener("change", function () {
    document.body.classList.toggle("dark", this.checked);
    document.body.classList.toggle("light", !this.checked);
});

// =====================================================
// LOADING SPINNER
// Prevents spinner from disappearing when multiple requests
// are running simultaneously.
// =====================================================

function showSpinner() {
    spinnerCount++;
    loadingSpinner.classList.remove("d-none");
}

function hideSpinner() {
    spinnerCount = Math.max(0, spinnerCount - 1);

    if (spinnerCount === 0) {
        loadingSpinner.classList.add("d-none");
    }
}

// =====================================================
// CACHE SYSTEM
// Cache weather responses for 5 minutes.
// =====================================================

function getCachedData(key) {
    // Check memory cache first
    const memoryData = memoryCache.get(key);

    if (memoryData && Date.now() - memoryData.time < WEATHER_CACHE_DURATION) {
        return memoryData.data;
    }

    // Check localStorage cache
    try {
        const stored = localStorage.getItem(key);

        if (stored) {
            const parsed = JSON.parse(stored);

            if (Date.now() - parsed.time < WEATHER_CACHE_DURATION) {
                memoryCache.set(key, parsed);
                return parsed.data;
            }

            localStorage.removeItem(key);
        }
    } catch (error) {
        console.warn("Cache read error:", error);
    }

    return null;
}

function saveCachedData(key, data) {
    const cacheEntry = {
        time: Date.now(),
        data: data
    };

    // Save in memory
    memoryCache.set(key, cacheEntry);

    // Save in localStorage
    try {
        localStorage.setItem(key, JSON.stringify(cacheEntry));
    } catch (error) {
        console.warn("Cache storage unavailable:", error);
    }
}

// =====================================================
// API REQUEST HELPER
// =====================================================

async function fetchAPI(url, cacheKey = url) {
    // Return cached response if available
    const cachedData = getCachedData(cacheKey);

    if (cachedData) {
        return cachedData;
    }

    const response = await fetch(url);

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
            errorData?.message || `Request failed (${response.status})`
        );
    }

    const data = await response.json();

    saveCachedData(cacheKey, data);

    return data;
}

// =====================================================
// INITIAL LOCATION WEATHER
// =====================================================

window.addEventListener("load", () => {
    if (!navigator.geolocation) {
        console.warn("Geolocation is not supported.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            loadWeather(lat, lon);
        },
        error => {
            console.warn("Location access unavailable:", error.message);
        },
        {
            enableHighAccuracy: false,
            timeout: 8000,
            maximumAge: 300000
        }
    );
});

// =====================================================
// MAIN WEATHER LOADER
// Current weather and forecast run independently.
// =====================================================

function loadWeather(lat, lon) {
    fetchWeatherByCoords(lat, lon);
    fetchForecastByCoords(lat, lon);
}

// =====================================================
// WEATHER BY COORDINATES
// =====================================================

async function fetchWeatherByCoords(lat, lon) {
    const cacheKey = `weather-${lat}-${lon}`;

    const url =
        `https://api.openweathermap.org/data/2.5/weather` +
        `?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    showSpinner();

    try {
        const data = await fetchAPI(url, cacheKey);
        showCurrentWeather(data);
    } catch (error) {
        showError(error.message);
    } finally {
        hideSpinner();
    }
}

async function fetchForecastByCoords(lat, lon) {
    const cacheKey = `forecast-${lat}-${lon}`;

    const url =
        `https://api.openweathermap.org/data/2.5/forecast` +
        `?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    showSpinner();

    try {
        const data = await fetchAPI(url, cacheKey);
        showForecast(data);
    } catch (error) {
        showForecastError(error.message);
    } finally {
        hideSpinner();
    }
}

// =====================================================
// AUTOCOMPLETE — OPTIMIZED
// Debounce + AbortController + request protection
// =====================================================

cityInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);

    suggestionsBox.innerHTML = "";
    activeIndex = -1;

    const query = cityInput.value.trim();

    if (query.length < 2) {
        suggestions = [];
        return;
    }

    searchTimeout = setTimeout(() => {
        performLocationSearch(query);
    }, SEARCH_DEBOUNCE_DELAY);
});

async function performLocationSearch(query) {
    // Cancel previous search
    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const currentQuery = query;

    try {
        const results = await searchLocation(
            currentQuery,
            searchController.signal
        );

        // Ignore outdated results
        if (cityInput.value.trim() !== currentQuery) {
            return;
        }

        const unique = [];
        const seen = new Set();

        results.forEach(location => {
            if (
                location.place_id &&
                !seen.has(location.place_id)
            ) {
                seen.add(location.place_id);
                unique.push(location);
            }
        });

        suggestions = unique.filter(location =>
            ["city", "town", "village", "hamlet", "locality"].includes(location.type) ||
            location.address?.postcode === currentQuery
        );

        displaySuggestions();

    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("Location search error:", error);
        }
    }
}

// =====================================================
// LOCATION SEARCH
// Uses one search request instead of multiple requests.
// =====================================================

async function searchLocation(query, signal) {
    const url =
        `https://nominatim.openstreetmap.org/search` +
        `?format=json` +
        `&limit=5` +
        `&q=${encodeURIComponent(query)}` +
        `&addressdetails=1`;

    const response = await fetch(url, { signal });

    if (!response.ok) {
        throw new Error("Location search failed");
    }

    return await response.json();
}

// =====================================================
// DISPLAY AUTOCOMPLETE SUGGESTIONS
// =====================================================

function displaySuggestions() {
    suggestionsBox.innerHTML = "";

    suggestions.forEach((location, index) => {
        const li = document.createElement("li");

        li.className = "list-group-item list-group-item-action suggestion-item";
        li.textContent = location.display_name;
        li.dataset.index = index;

        li.addEventListener("click", () => {
            selectSuggestion(index);
        });

        suggestionsBox.appendChild(li);
    });
}

// =====================================================
// KEYBOARD NAVIGATION
// =====================================================

cityInput.addEventListener("keydown", event => {
    const items = suggestionsBox.getElementsByTagName("li");

    if (event.key === "ArrowDown") {
        event.preventDefault();

        if (activeIndex < items.length - 1) {
            activeIndex++;
        }

        updateHighlight(items);
    }

    else if (event.key === "ArrowUp") {
        event.preventDefault();

        if (activeIndex > 0) {
            activeIndex--;
        }

        updateHighlight(items);
    }

    else if (event.key === "Enter") {
        if (activeIndex >= 0 && suggestions[activeIndex]) {
            event.preventDefault();
            selectSuggestion(activeIndex);
        }
    }

    else if (event.key === "Escape") {
        suggestionsBox.innerHTML = "";
        activeIndex = -1;
    }
});

function updateHighlight(items) {
    Array.from(items).forEach((item, index) => {
        item.classList.toggle("active", index === activeIndex);
    });
}

// =====================================================
// SELECT LOCATION
// =====================================================

function selectSuggestion(index) {
    const selected = suggestions[index];

    if (!selected) return;

    cityInput.value = selected.display_name;
    suggestionsBox.innerHTML = "";

    const lat = selected.lat;
    const lon = selected.lon;

    loadWeather(lat, lon);
}

// Clear autocomplete on blur
cityInput.addEventListener("blur", () => {
    setTimeout(() => {
        suggestionsBox.innerHTML = "";
    }, 150);
});

// =====================================================
// MANUAL CITY SEARCH
// =====================================================

function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        alert("Please enter a city name.");
        return;
    }

    suggestionsBox.innerHTML = "";

    fetchWeatherByCity(city);
    fetchForecastByCity(city);
}

// =====================================================
// WEATHER BY CITY
// =====================================================

async function fetchWeatherByCity(city) {
    const cacheKey = `weather-city-${city.toLowerCase()}`;

    const url =
        `https://api.openweathermap.org/data/2.5/weather` +
        `?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    showSpinner();

    try {
        const data = await fetchAPI(url, cacheKey);
        showCurrentWeather(data);
    } catch (error) {
        showError(error.message);
    } finally {
        hideSpinner();
    }
}

async function fetchForecastByCity(city) {
    const cacheKey = `forecast-city-${city.toLowerCase()}`;

    const url =
        `https://api.openweathermap.org/data/2.5/forecast` +
        `?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    showSpinner();

    try {
        const data = await fetchAPI(url, cacheKey);
        showForecast(data);
    } catch (error) {
        showForecastError(error.message);
    } finally {
        hideSpinner();
    }
}

// =====================================================
// CURRENT WEATHER DISPLAY
// =====================================================

function showCurrentWeather(data) {
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    const weatherType = data.weather[0].main.toLowerCase();

    updateWeatherVideo(weatherType);

    weatherResult.innerHTML = `
        <div class="card shadow-sm">
            <div class="card-body d-flex flex-column flex-md-row align-items-center">
                <img
                    src="${iconUrl}"
                    alt="Weather icon"
                    class="me-md-4"
                    loading="lazy"
                />

                <div>
                    <h3>${data.name}, ${data.sys.country}</h3>

                    <p>🌡 Temperature: ${data.main.temp}°C</p>
                    <p>💧 Humidity: ${data.main.humidity}%</p>
                    <p>🌬 Wind Speed: ${data.wind.speed} m/s</p>
                    <p>🌤 Weather: ${data.weather[0].description}</p>
                </div>
            </div>
        </div>
    `;
}

// =====================================================
// DYNAMIC WEATHER BACKGROUND
// =====================================================

function updateWeatherVideo(weatherType) {
    let videoSrc;

    switch (weatherType) {
        case "clear":
            videoSrc = "clear.mp4";
            break;

        case "clouds":
            videoSrc = "clouds.mp4";
            break;

        case "rain":
        case "drizzle":
            videoSrc = "rain.mp4";
            break;

        case "snow":
            videoSrc = "snow.mp4";
            break;

        case "mist":
        case "fog":
        case "haze":
        case "thunderstorm":
            videoSrc = "mist.mp4";
            break;

        default:
            videoSrc = "default.mp4";
    }

    // Avoid reloading the same video
    if (weatherVideo.getAttribute("src") === videoSrc) {
        return;
    }

    // Reduce video loading on mobile or data-saving mode
    const connection = navigator.connection;

    const shouldUseStaticBackground =
        window.innerWidth < 600 ||
        connection?.saveData === true ||
        connection?.effectiveType === "2g";

    if (shouldUseStaticBackground) {
        weatherVideo.pause();
        weatherVideo.removeAttribute("src");
        weatherVideo.load();
        document.body.style.backgroundImage = `url('icon-512.png')`;
        return;
    }

    document.body.style.backgroundImage = "";

    weatherVideo.pause();
    weatherVideo.src = videoSrc;
    weatherVideo.preload = "none";
    weatherVideo.load();

    const playPromise = weatherVideo.play();

    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.warn("Video playback unavailable:", error);
        });
    }
}

// =====================================================
// FORECAST DISPLAY
// =====================================================

function showForecast(data) {
    forecastResult.innerHTML = `
        <h4 class="mb-3">📅 3-Day Forecast</h4>
    `;

    const filtered = data.list
        .filter(item => item.dt_txt.includes("12:00:00"))
        .slice(0, 3);

    const cards = filtered.map(day => {
        const date = new Date(day.dt * 1000);

        const weekday = date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric"
        });

        const iconUrl =
            `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

        return `
            <div class="col-md-4 mb-3">
                <div class="card shadow-sm text-center">
                    <div class="card-body">
                        <h5>${weekday}</h5>

                        <img
                            src="${iconUrl}"
                            alt="Weather icon"
                            loading="lazy"
                        />

                        <p>${day.weather[0].description}</p>
                        <p>🌡 ${day.main.temp}°C</p>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    forecastResult.innerHTML += cards;
}

// =====================================================
// ERROR HANDLERS
// =====================================================

function showError(message) {
    weatherResult.innerHTML = `
        <div class="alert alert-danger">
            ❌ ${message}
        </div>
    `;
}

function showForecastError(message) {
    forecastResult.innerHTML = `
        <div class="alert alert-warning mt-3">
            ⚠️ ${message}
        </div>
    `;
}

// =====================================================
// SERVICE WORKER
// =====================================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js")
            .then(() => {
                console.log("✅ Service Worker registered");
            })
            .catch(error => {
                console.error("Service Worker registration failed:", error);
            });
    });
}
