# Currency Converter

Convert between 10 currencies — VND, USD, EUR, GBP, JPY, KRW, CNY, AUD, SGD and THB — right in the browser.

## Features

- Live conversion as you type, with a swap button and quick-amount chips
- The same amount shown in all 10 currencies at once
- Unit rates both ways (1 VND = … USD and 1 USD = … VND)
- Editable exchange rates: type today's rate and it is saved on your device
- Last 5 conversions kept in local history, copy-result button

## Notes

Default rates are approximate starting points, not live market data — edit them to match today's rate. Everything is client-side; rates and history live in `localStorage` only. No build step, no API key: open `index.html` and it works.
