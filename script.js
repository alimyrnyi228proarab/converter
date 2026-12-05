// Список валют и кодов стран для флагов (flagcdn.com)
const CURRENCIES = [
  { code: 'SGD', country: 'sg', name: 'Singapore Dollar' },
  { code: 'USD', country: 'us', name: 'US Dollar' },
  { code: 'EUR', country: 'eu', name: 'Euro' },
  { code: 'GBP', country: 'gb', name: 'British Pound' },
  { code: 'KGS', country: 'kg', name: 'Kyrgyzstani Som' },
  { code: 'RUB', country: 'ru', name: 'Russian Ruble' },
  { code: 'KZT', country: 'kz', name: 'Kazakhstani Tenge' },
  { code: 'JPY', country: 'jp', name: 'Japanese Yen' },
  { code: 'CNY', country: 'cn', name: 'Chinese Yuan' },
  { code: 'KRW', country: 'kr', name: 'South Korean Won' },
  { code: 'AUD', country: 'au', name: 'Australian Dollar' },
  { code: 'CAD', country: 'ca', name: 'Canadian Dollar' },
  { code: 'CHF', country: 'ch', name: 'Swiss Franc' },
  { code: 'TRY', country: 'tr', name: 'Turkish Lira' },
  { code: 'AED', country: 'ae', name: 'UAE Dirham' },
  { code: 'INR', country: 'in', name: 'Indian Rupee' },
  { code: 'UZS', country: 'uz', name: 'Uzbekistani Som' },
  { code: 'THB', country: 'th', name: 'Thai Baht' },
  { code: 'MYR', country: 'my', name: 'Malaysian Ringgit' },
  { code: 'IDR', country: 'id', name: 'Indonesian Rupiah' }
];

// 7 популярных валют для верхней панели к сому (USD, EUR и еще 5)
const TOP_TICKER_CODES = ['USD', 'EUR', 'RUB', 'KZT', 'GBP', 'CNY', 'TRY'];

// Резервные курсы к KGS на случай отсутствия интернета
const FALLBACK_KGS_RATES = {
  USD: 87.45,
  EUR: 94.80,
  RUB: 0.96,
  KZT: 0.18,
  GBP: 111.20,
  CNY: 12.10,
  TRY: 2.55
};

// Состояние приложения (по умолчанию как в Figma: SGD -> USD, 1000.00)
let state = {
  from: 'SGD',
  to: 'USD',
  rates: { USD: 0.7367, SGD: 1 },
  lastEdited: 'from'
};

// DOM-элементы
const ratesTickerEl = document.getElementById('rates-ticker');
const fromInput = document.getElementById('from-amount');
const toInput = document.getElementById('to-amount');
const fromFlag = document.getElementById('from-flag');
const toFlag = document.getElementById('to-flag');
const fromCodeEl = document.getElementById('from-code');
const toCodeEl = document.getElementById('to-code');
const rateTextEl = document.getElementById('exchange-rate-text');
const apiStatusEl = document.getElementById('api-status');
const swapBtn = document.getElementById('swap-btn');

const fromSelector = document.getElementById('from-selector');
const toSelector = document.getElementById('to-selector');
const fromDropdown = document.getElementById('from-dropdown');
const toDropdown = document.getElementById('to-dropdown');
const fromSearch = document.getElementById('from-search');
const toSearch = document.getElementById('to-search');
const fromList = document.getElementById('from-list');
const toList = document.getElementById('to-list');

function getFlagUrl(code) {
  const item = CURRENCIES.find((c) => c.code === code);
  const country = item ? item.country : code.slice(0, 2).toLowerCase();
  return `https://flagcdn.com/w80/${country}.png`;
}

// Загрузка живых курсов для верхней панели (сколько стоит 1 единица валюты в сомах KGS)
async function fetchKgsTickerRates() {
  let kgsBasedRates = { ...FALLBACK_KGS_RATES };

  try {
    const response = await fetch('https://open.er-api.com/v6/latest/KGS');
    if (response.ok) {
      const data = await response.json();
      if (data && data.result === 'success' && data.rates) {
        TOP_TICKER_CODES.forEach((code) => {
          if (data.rates[code] && data.rates[code] > 0) {
            // data.rates[code] = сколько валюты за 1 KGS, поэтому 1 / rate = сколько сом за 1 единицу валюты
            kgsBasedRates[code] = 1 / data.rates[code];
          }
        });
      }
    }
  } catch (e) {
    // Используем резервные значения при ошибке сети
  }

  renderTopTicker(kgsBasedRates);
}

// Отрисовка верхней панели (USD, EUR и еще 5 валют в сомах)
function renderTopTicker(ratesInKgs) {
  ratesTickerEl.innerHTML = '';

  TOP_TICKER_CODES.forEach((code) => {
    const price = ratesInKgs[code];
    const formattedPrice = price < 1 ? price.toFixed(3) : price.toFixed(2);

    const chip = document.createElement('div');
    chip.className = 'ticker-chip';
    chip.title = `Нажмите, чтобы конвертировать ${code} → KGS`;
    chip.innerHTML = `
      <div class="ticker-top">
        <img src="${getFlagUrl(code)}" alt="${code}" />
        <span class="ticker-code">${code}</span>
      </div>
      <div class="ticker-price">${formattedPrice} <span>сом</span></div>
    `;

    // При клике на плашку подставляем эту валюту -> KGS в конвертер
    chip.addEventListener('click', () => {
      state.from = code;
      state.to = 'KGS';
      state.lastEdited = 'from';
      fromInput.value = '100.00';
      updateCurrencyUI();
      fetchRates(state.from);
    });

    ratesTickerEl.appendChild(chip);
  });
}

// Загрузка живых курсов для основного конвертера
async function fetchRates(baseCurrency) {
  apiStatusEl.classList.remove('error');
  apiStatusEl.textContent = 'Updating live rates...';

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
    if (!response.ok) throw new Error('Network error');
    const data = await response.json();

    if (data && data.result === 'success') {
      state.rates = data.rates;
      const updatedDate = data.time_last_update_utc
        ? data.time_last_update_utc.slice(0, 16) + ' UTC'
        : 'Live';
      apiStatusEl.textContent = `Live API rate • Updated: ${updatedDate}`;
      recalculate();
    } else {
      throw new Error('Invalid API response');
    }
  } catch (err) {
    apiStatusEl.classList.add('error');
    apiStatusEl.textContent = 'Offline fallback rate used (API unreachable)';
    recalculate();
  }
}

// Пересчет значений и обновление строки курса
function recalculate() {
  const rate = state.rates[state.to] || 1;
  rateTextEl.textContent = `1 ${state.from} = ${rate.toFixed(4)} ${state.to}`;

  if (state.lastEdited === 'from') {
    const amount = parseFloat(fromInput.value);
    if (isNaN(amount)) {
      toInput.value = '';
    } else {
      toInput.value = (amount * rate).toFixed(2);
    }
  } else {
    const converted = parseFloat(toInput.value);
    if (isNaN(converted) || rate === 0) {
      fromInput.value = '';
    } else {
      fromInput.value = (converted / rate).toFixed(2);
    }
  }
}

// Обновление UI флагов и кодов
function updateCurrencyUI() {
  fromCodeEl.textContent = state.from;
  toCodeEl.textContent = state.to;
  fromFlag.src = getFlagUrl(state.from);
  fromFlag.alt = state.from;
  toFlag.src = getFlagUrl(state.to);
  toFlag.alt = state.to;
  renderLists();
}

// Отрисовка выпадающих списков валют
function renderLists() {
  renderSingleList(fromList, fromSearch.value, state.from, (selectedCode) => {
    state.from = selectedCode;
    fromDropdown.classList.remove('open');
    updateCurrencyUI();
    fetchRates(state.from);
  });

  renderSingleList(toList, toSearch.value, state.to, (selectedCode) => {
    state.to = selectedCode;
    toDropdown.classList.remove('open');
    updateCurrencyUI();
    recalculate();
  });
}

function renderSingleList(container, query, activeCode, onSelect) {
  const q = query.trim().toLowerCase();
  container.innerHTML = '';

  CURRENCIES.filter(
    (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
  ).forEach((currency) => {
    const item = document.createElement('div');
    item.className = 'dropdown-item' + (currency.code === activeCode ? ' active' : '');
    item.innerHTML = `
      <img src="${getFlagUrl(currency.code)}" alt="${currency.code}" />
      <strong>${currency.code}</strong>
      <span class="name">${currency.name}</span>
    `;
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelect(currency.code);
    });
    container.appendChild(item);
  });
}

// Обработчики ввода сумм (двусторонняя конвертация)
fromInput.addEventListener('input', () => {
  state.lastEdited = 'from';
  recalculate();
});

toInput.addEventListener('input', () => {
  state.lastEdited = 'to';
  recalculate();
});

// Форматирование до .00 при потере фокуса
fromInput.addEventListener('blur', () => {
  if (fromInput.value !== '') {
    fromInput.value = parseFloat(fromInput.value).toFixed(2);
  }
});

toInput.addEventListener('blur', () => {
  if (toInput.value !== '') {
    toInput.value = parseFloat(toInput.value).toFixed(2);
  }
});

// Переворот валют (Swap)
swapBtn.addEventListener('click', () => {
  swapBtn.classList.toggle('rotated');
  const temp = state.from;
  state.from = state.to;
  state.to = temp;
  state.lastEdited = 'from';
  updateCurrencyUI();
  fetchRates(state.from);
});

// Открытие / закрытие выпадающих списков
fromSelector.addEventListener('click', (e) => {
  if (e.target === fromSearch) return;
  toDropdown.classList.remove('open');
  fromDropdown.classList.toggle('open');
  if (fromDropdown.classList.contains('open')) {
    fromSearch.value = '';
    renderLists();
    fromSearch.focus();
  }
});

toSelector.addEventListener('click', (e) => {
  if (e.target === toSearch) return;
  fromDropdown.classList.remove('open');
  toDropdown.classList.toggle('open');
  if (toDropdown.classList.contains('open')) {
    toSearch.value = '';
    renderLists();
    toSearch.focus();
  }
});

fromSearch.addEventListener('input', renderLists);
toSearch.addEventListener('input', renderLists);

document.addEventListener('click', (e) => {
  if (!fromSelector.contains(e.target)) fromDropdown.classList.remove('open');
  if (!toSelector.contains(e.target)) toDropdown.classList.remove('open');
});

// Инициализация
fetchKgsTickerRates();
updateCurrencyUI();
fetchRates(state.from);