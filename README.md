# Ledgerly — Personal Finance Dashboard

Ledgerly is a responsive, browser-based income and expense tracker in Indian rupees (INR). Add transactions, keep an eye on your balance, and review spending by category. Your transaction data stays in your browser's local storage.

## Features

- At-a-glance totals for income, expenses, and current balance.
- Transaction form with description, amount, type, category, and date validation.
- Transaction history with green income amounts, red expense amounts, type filtering, and per-transaction deletion.
- Friendly empty states for a new ledger or a filter with no matching transactions.
- Automatic saving to browser local storage.
- Category-wise expense summary.
- CSV download of all transactions.
- Light and dark themes, with the selected theme remembered in this browser.
- Responsive layouts, keyboard-friendly controls, and visible focus indicators.

## Technologies used

- HTML5
- CSS3 (Flexbox, CSS Grid, and responsive media queries)
- Vanilla JavaScript (ES6+)
- Browser localStorage and the Blob/download APIs

## How to run

1. Open the project folder in Visual Studio Code.
2. Open `index.html` in a browser. You can also use the VS Code **Live Preview** or **Live Server** extension and choose **Show Preview** / **Open with Live Server**.
3. Add a transaction using the form. It appears in the dashboard and remains saved in the same browser.

No build step, package installation, or server-side setup is required. The Google Fonts link is optional; the page falls back to system sans-serif fonts if the fonts are unavailable.

## Screenshots

Add screenshots of the dashboard here after running the project, for example:

![Ledgerly dashboard screenshot](screenshots/dashboard.png)

## AI assistance

AI tools assisted with generating and reviewing the initial project structure, interface, and application logic. The project owner should review, understand, and test the code before submission.
