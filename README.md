# 🌦️ WeatherNow — Weather Forecast Application

<p align="center">
  **A modern and interactive weather forecasting web application**
  <br/>
  Get real-time weather updates, explore upcoming forecasts, and experience dynamic weather animations.
  <br/><br/>
  <a href="https://weather-forecast-omega-dusky.vercel.app/"><strong>🌐 Live Demo</strong></a>
  &nbsp; | &nbsp;
  <a href="https://github.com/Sehgal1001/weather-forecast"><strong>📂 GitHub Repository</strong></a>
</p>

---

## 📌 About The Project

**WeatherNow** is a responsive weather forecasting web application designed to provide users with real-time weather information and upcoming weather predictions for different locations.

The application allows users to search for cities or PIN codes, automatically detect their current location, and view weather conditions through an interactive interface.

One of its key features is its **dynamic weather background**, which changes according to the current weather conditions, creating a more engaging user experience.

## ✨ Features

- 🌍 **Real-Time Weather:** Get current weather information for different locations.
- 📍 **Live Location Detection:** Automatically fetch weather based on your geographical location.
- 🔎 **Smart Location Search:** Search cities and PIN codes with autocomplete suggestions.
- 📅 **3-Day Weather Forecast:** Explore upcoming weather conditions.
- 🌡️ **Temperature Details:** View current temperature in Celsius.
- 💧 **Humidity Information:** Check atmospheric humidity levels.
- 🌬️ **Wind Speed:** Get wind speed information.
- 🎬 **Dynamic Weather Backgrounds:** Background videos change according to weather conditions.
- 🌙 **Dark Mode:** Switch between light and dark themes.
- ⏳ **Loading Animation:** Interactive loading spinner while fetching weather data.
- 📱 **Responsive Design:** Optimized for desktop, tablet, and mobile devices.
- 📲 **PWA Support:** Installable application with a web app manifest and service worker.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and animations |
| JavaScript | Functionality and API integration |
| Bootstrap 5 | Responsive UI components |
| OpenWeatherMap API | Real-time weather and forecast data |
| OpenStreetMap Nominatim | Location search and autocomplete |
| PWA | Installable application support |
| Vercel | Deployment and hosting |

## ⚙️ How It Works

1. The application requests the user's current location (with permission).
2. The location coordinates are used to fetch weather information.
3. Users can alternatively search for a city or PIN code.
4. The application retrieves current weather and forecast data through the OpenWeatherMap API.
5. Weather information is displayed through interactive cards.
6. The background video automatically changes according to weather conditions.

## 📂 Project Structure

```text
weather-forecast/
│
├── index.html          # Main application page
├── style.css           # Styling and responsive design
├── script.js           # JavaScript functionality and API calls
│
├── manifest.json       # PWA configuration
├── service-worker.js   # Service worker
│
├── clear.mp4           # Clear weather background
├── clouds.mp4          # Cloudy weather background
├── rain.mp4            # Rainy weather background
├── snow.mp4            # Snowy weather background
├── mist.mp4            # Misty weather background
├── default.mp4         # Default background video
│
├── icon-192.png        # PWA application icon
└── icon-512.png        # PWA application icon
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Sehgal1001/weather-forecast.git
```

### 2. Navigate to the Project Directory

```bash
cd weather-forecast
```

### 3. Configure API Key

The application uses the OpenWeatherMap API.

Get your API key from:

https://openweathermap.org/api

Add your API key in `script.js`:

```javascript
const apiKey = "YOUR_API_KEY";
```

### 4. Run the Application

Open `index.html` in your browser or use the **Live Server** extension in VS Code.

## 🔑 API Integration

This project uses:

- **OpenWeatherMap Current Weather API** — Retrieves current weather conditions.
- **OpenWeatherMap 5 Day / 3 Hour Forecast API** — Provides forecast data used to display a 3-day forecast.
- **OpenStreetMap Nominatim API** — Provides location search and autocomplete functionality.

## 🌐 Live Application

<p align="center">
  **Experience WeatherNow**
  <br/><br/>
  <a href="https://weather-forecast-omega-dusky.vercel.app/">
    🚀 OPEN LIVE WEATHER APPLICATION
  </a>
</p>

## 🎯 Key Learnings

Building this project helped me strengthen my understanding of:

- Working with third-party REST APIs using JavaScript Fetch.
- Asynchronous JavaScript and Promise handling.
- Dynamic DOM manipulation.
- Geolocation API integration.
- Implementing autocomplete search functionality.
- Responsive web design using Bootstrap.
- Managing dynamic video backgrounds.
- Progressive Web Application (PWA) fundamentals.
- Deploying web applications using Vercel.

## 👨‍💻 Developer

**Aniket Sahgal**

CSE Student | Full Stack Developer

- GitHub: [@Sehgal1001](https://github.com/Sehgal1001)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/aniket-sahgal-297a67276/)
- Portfolio: [Visit My Portfolio](https://github.com/Sehgal1001)

---

<p align="center">
  ⭐ If you like this project, consider giving it a star!
  <br/>
  **Built with ❤️ by Aniket Sahgal**
</p>
