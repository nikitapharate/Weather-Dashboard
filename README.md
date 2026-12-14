# SkyCast – Weather Dashboard

A responsive weather dashboard built with React and Vite. It uses the free Open-Meteo Geocoding and Forecast APIs and does not require an API key.

## Features
- Search for a city by name.
- Current temperature, feels-like temperature, humidity, wind speed and precipitation.
- Five-day forecast with daily high/low temperatures.
- Celsius/Fahrenheit display toggle.
- Loading and error states.
- Responsive desktop and mobile layout.

## Run locally
1. Install Node.js LTS.
2. Open this folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL displayed by Vite.

## Build for deployment
Run `npm run build`. Deploy the generated `dist/` folder or import this repository into Vercel using the Vite preset.

## Data source
Open-Meteo: https://open-meteo.com/
The app makes browser requests to the public geocoding and forecast endpoints. An internet connection is required.
