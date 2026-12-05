# Payroll & Overtime Calculator

A weekly payroll calculator for a small business — split hours into regular, overtime (1.5×) and double time (2×), apply progressive tax, deduct health insurance and retirement, and see each person's payslip.

**Live demo:** https://frenkiofficial.github.io/payroll-overtime-calculator/

## What it does

- **Overtime rules** — first 40 hours at the normal rate, hours 41–50 at 1.5×, hours over 50 at 2×.
- **Progressive tax** — 10% on the first $500 of gross, 12% on the next $500, 22% above $1,000.
- **Deductions** — health insurance $30/week (flat) + retirement 5% of gross. Net pay = gross − tax − retirement − health.
- **Live editing** — change any employee's hours in the table and every total updates instantly.
- **Payslip** — click any row to see that person's full pay breakdown.
- **Add employee** — add staff with name, role, hourly rate and hours.
- **Sample payroll** — one click loads a realistic 6-person week (gross $4,067.00, tax $431.96, net $3,251.69, 16 overtime hours).

## How it works

Pure HTML, CSS and JavaScript — no build step, no API key, no server. Open `index.html` in a browser or serve the folder with any static host. All data lives in `data.js`; pay rules live in `app.js`.

## Files

- `index.html` — page structure
- `styles.css` — styling
- `app.js` — pay calculation logic + UI
- `data.js` — company, pay rules and sample employees

---

Built by [@frenkiofficial](https://github.com/frenkiofficial)
