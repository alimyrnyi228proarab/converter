# Currency Converter — Live Exchange Rate App

## 1. Project Description
**Currency Converter** is a clean and responsive web application that allows users to convert between 20 world currencies in real time and monitor live exchange rates against the Kyrgyzstani Som (KGS).

The main purpose of this project is to provide fast, accurate, and user-friendly currency conversion with bidirectional calculation and instant rate previews.

- **FIGMA** - [CLICK ME](#)
- **PRESENTATION** - [CLICK ME](#)

## 2. Project Goals
- Provide real-time currency conversion across 20 global currencies.
- Display live exchange rates of 7 major currencies relative to the Kyrgyzstani Som (KGS).
- Build a clean, intuitive, and responsive user interface.
- Practice working with HTML5, CSS3, and modern JavaScript (ES6+).
- Learn how to integrate external REST APIs with offline fallback handling.

## 3. Technologies Used
- **HTML5** — semantic website structure.
- **CSS3** — styling, Flexbox/Grid layout, and responsive design.
- **JavaScript (ES6+)** — bidirectional calculation, search filtering, and state management.
- **Fetch API** — retrieving live exchange rate data asynchronously.
- **FlagCDN** — dynamic country flags for currencies.
- **Google Fonts (Roboto)** — clean typography.
- **GitHub** — source code hosting.

## 4. API Integration
The project integrates an external exchange rate API with two endpoints:

### Base Currency Rates API
- **API URL:** `https://open.er-api.com/v6/latest/{baseCurrency}`
- **Method:** `GET`
- **Purpose:** Retrieve live exchange rates for the selected source currency.
- **Data:** Conversion rates map and last update timestamp (`UTC`).

### KGS Ticker Rates API
- **API URL:** `https://open.er-api.com/v6/latest/KGS`
- **Method:** `GET`
- **Purpose:** Fetch live rates of 7 popular currencies (`USD`, `EUR`, `RUB`, `KZT`, `GBP`, `CNY`, `TRY`) relative to KGS.
- **Data:** Exchange rates used to calculate `1 unit = X KGS`.

JavaScript **Fetch API** is used with `async/await` and built-in fallback rates in case the network is unreachable.

## 5. Main Features
- Real-time conversion across 20 supported currencies.
- Bidirectional input calculation (edit either "Amount" or "Converted Amount").
- Top live ticker bar showing 7 major currencies in Kyrgyzstani Som (KGS) with one-click quick selection.
- Searchable currency dropdown menus with country flags.
- One-click currency swap button with smooth rotation animation.
- Indicative exchange rate display and live API update status.
- Offline fallback mode when the API is unavailable.
- Responsive design for desktop and mobile devices.

## 6. Design
The interface follows a modern fintech aesthetic based on a Figma mockup:
- Soft lavender-to-light-gray gradient background (`#E8E9F8` to `#F6F7FB`).
- Crisp white converter card (`#FFFFFF`) with subtle shadows and rounded corners.
- Deep navy (`#1F2261`) and indigo (`#26278D`) primary accents.
- Circular country flags (`flagcdn.com`) and clean `Roboto` typography.

## 7. Project Structure
```text
currency-converter
│
├── index.html
├── style.css
├── script.js
├── OIP.jpg
└── README.md


8. Installation and Launch
Download or clone the project from GitHub.

Open the project folder in Visual Studio Code.

Open the index.html file using Live Server (or directly in your browser).

Make sure you have an active internet connection to load live exchange rates.

Select your currencies, enter an amount, and convert!

9. Project Architecture
HTML builds the top KGS rates ticker, converter card, dropdown selectors, and rate footer.

CSS manages the card layout, custom dropdowns, animations, and mobile responsiveness.

JavaScript handles user input events, dropdown search filtering, currency swapping, and dynamic DOM updates.

Fetch API connects the application to ExchangeRate-API (open.er-api.com).

JSON responses are parsed to compute conversion rates and display update timestamps.

10. Author
Student: Alisher Kubatbekov

Project: Currency Converter

Course: Web Technology

Institution: Ala-Too International University
