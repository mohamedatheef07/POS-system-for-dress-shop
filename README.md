# NEW MALLIKAS — CLOTHING RETAIL POS SYSTEM
> **Location:** Main Street, Manana, Kalawana, Ratnapura, Sri Lanka.

A professional, ultra-premium, production-ready full-stack Point of Sale (POS) and inventory management web application tailored for **"NEW MALLIKAS"** clothing boutique store.

---

## 🌟 Professional Features

### 1. Unified Authentication System
* **Role-Based Access Control (RBAC):** Separate interfaces and dashboard modules for **Administrators** and **Cashier Terminals**.
* **Session Safeguards:** Powered by secure JWT token storage and automated browser session expiration timers.
* **Credentials Hashing:** Strong server-side bcrypt password hashing protects staff data records.

### 2. Live Analytical Dashboard
* **Store KPIs:** Instant visibility of total lifetime gross sales revenue, apparel catalog count, out-of-stock alarms, and active loyalty customer registry.
* **Dynamic Recharts Charts:** Highly responsive Area charts of weekly turnover curves and multi-colored Bar charts highlighting best-selling garments.
* **Cashier Ledger:** Lists recent checkout invoices showing cashier names, payment methods, transaction timestamps and total amounts.

### 3. Clothes Products Catalog
* **Apparel Index:** Manages clothing specifications (Name, Barcode ID, Sizes, Colors, Brands, Sell Prices, Stock Quantities, Images).
* **Robust Filters:** Sort and find items instantly using category labels (e.g., Mens Wear, Ladies Wear) or size layouts (XS to XXL).
* **Media Uploads:** Directly attach real garments photos via Multi-part Form uploads.
* **Stock Overrides:** Manual audit-ready stock adjustments with reason notes (Supplier restocks or tags damage adjustments).

### 4. Cashier Billing Desk (POS Screen)
* **Simulated Barcode Scan:** Press `F9` to focus on the scan field, scan/type item tags, and auto-add items to billing carts.
* **Shopper Linkage:** Press `F4` to lookup active customer numbers or register a new customer on-the-fly without leaving the cart.
* **Flexible Discounts & Taxes:** Apply quick percentages (0% to 15%) cart discounts, while VAT taxes compute dynamically based on settings.
* **Simulated Payments Drawer:** Select Cash, Card, or QR pay options. Displays exact cash changes to render.
* **Direct Thermal Printing:** Completion of checkout automatically launches monospaced 80mm thermal receipt formats for physical print.

### 5. Financial Audit & Customer Profiles
* **CSV Statement Exporter:** Filter sales records by any custom date-range and trigger instant CSV spreadsheet accounting downloads.
* **Loyalty Reward Points:** Auto-accumulates purchase values into linked customer profiles, viewing their entire invoices history.

---

## 🔑 Default Credentials
Use these pre-seeded accounts to explore the system:

| Username | Password | Access Role | Target Interface |
| :--- | :--- | :--- | :--- |
| **`ashraf`** | `ashraf123` | **Administrator** | Full Access & Settings |
| **`arham`** | `arham123` | **Cashier** | Checkout Billing Desk & Stock |

---

## ⌨️ Cashier Hotkeys (POS Desk)
No mouse required for fast-paced checkouts:
* **`F9`**: Focus cursor on **Barcode Scanner** input box.
* **`F4`**: Focus cursor on **Customer Phone Link** search field.
* **`F8`**: Trigger **Process Payment** checkout drawer drawer.

---

## ⚡ Smart Dual-Mode Database Fallback
To ensure this system runs **100% successfully on any local computer** without requiring complex pre-configured MySQL setups:
1. **Relational MySQL Mode:** If a local MySQL server is active, the system automatically binds and builds tables on it.
2. **Local JSON Database Mode:** If MySQL is not detected, the system **automatically falls back** to a lightweight file-database (`backend/database/data/*.json`).
   * This JSON store programmatically duplicates all SQL queries (inserts cashier sessions, hashes credentials, uploads clothes pictures, adjusts inventory, and registers customers). 
   * **Zero configurations required!**

---

## 🚀 Setup & Launch Guide

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended, tested on v26.1.0)
* npm (v8+, tested on v11.13.0)

### 1. Launching the Backend Server
Navigate to the `/backend` folder and run the developer launch:
```bash
cd backend
npm install
npm run dev
```
* **Status indicator:** If MySQL isn't found, you will see a console notice: `"MySQL connection failed. Activating intelligent JSON Local Database adapter..."`

### 2. Launching the Frontend Client
Open a second terminal window, navigate to the `/frontend` folder and start Vite:
```bash
cd frontend
npm install
npm run dev
```

### 3. Open Browser
Open your browser and navigate to the address shown in Vite (usually `http://localhost:5173`). Log in with the pre-seeded admin/cashier credentials to start billing!

---

## 📁 System Architecture
```text
POSSYSTEM/
├── backend/
│   ├── config/              # Database connection drivers & fallbacks
│   ├── controllers/         # MVC business controller routines
│   ├── database/            # SQL Schemas, seeds and JSON databases
│   ├── middleware/          # JWT authorization checkpoints
│   ├── routes/              # Express API end-points
│   ├── uploads/             # Apparel photograph storage
│   ├── .env                 # Environment parameters
│   └── server.js            # Server entrypoint
├── frontend/
│   ├── src/
│   │   ├── components/      # UI Layout headers, sidebars & printers
│   │   ├── context/         # Auth, Theme and Settings providers
│   │   ├── pages/           # Billing grids, catalog and reports
│   │   ├── services/        # Axios API networks
│   │   ├── index.css        # Tailwind directives and custom themes
│   │   ├── main.jsx         # App bootstrapping
│   │   └── App.jsx          # Route container
│   ├── tailwind.config.js   # Style customizer
│   └── vite.config.js       # Vite configuration with API proxies
└── README.md                # System documentation
```
