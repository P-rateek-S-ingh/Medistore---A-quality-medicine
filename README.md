# MediStore 🏥

A full-stack medical store web app built with **Django REST Framework + React + MongoDB**.

## Project Structure

```
medistore/
├── backend/               # Django + DRF
│   ├── api/               # Models, views, serializers, urls
│   ├── medistore/         # Django settings, main urls
│   ├── requirements.txt
│   ├── manage.py
│   └── .env.example
│
├── frontend/              # React (Vite)
│   ├── src/
│   │   ├── api/           # Axios API calls
│   │   ├── components/    # Navbar, MedicineCard
│   │   ├── context/       # CartContext
│   │   └── pages/         # Home, Medicines, Cart, Contact, Dashboard
│   ├── index.html
│   └── vite.config.js
│
└── setup.sh               # One-command setup
```

## Pages

| URL                          | Description                    |
|------------------------------|--------------------------------|
| `/`                          | Home — hero, categories, featured medicines |
| `/medicines`                 | Browse + filter medicines      |
| `/cart`                      | Cart + checkout form           |
| `/contact`                   | Contact form                   |
| `/admin-dashboard`           | Admin: orders + messages       |

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB running locally (`mongod`)

### 1. One-command setup
```bash
cd medistore
bash setup.sh
```

### 2. Run the app

**Terminal 1 — Backend:**
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open → **http://localhost:3000**  
Admin dashboard → **http://localhost:3000/admin-dashboard**  
Django admin → **http://localhost:8000/admin**

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/medicines/` | List medicines (with `?search=`, `?category=`, `?available=true`) |
| POST | `/api/medicines/` | Add medicine (admin) |
| GET | `/api/categories/` | List categories |
| POST | `/api/orders/` | Place order |
| GET | `/api/orders/` | List orders (admin) |
| PATCH | `/api/orders/{id}/update_status/` | Update order status |
| GET | `/api/orders/dashboard_stats/` | Stats for dashboard |
| POST | `/api/contacts/` | Submit contact message |
| GET | `/api/contacts/` | List messages (admin) |
| PATCH | `/api/contacts/{id}/mark_read/` | Mark message read |

## Environment Variables (backend/.env)

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=medistore_db
```

## Order Status Flow

```
pending → confirmed → ready → delivered
                    ↘ cancelled
```

## Adding Medicines

Use the Django admin at `http://localhost:8000/admin` to:
- Create categories (Antibiotics, Vitamins, etc.)
- Add medicines with images, price, stock
- View & manage orders

## Notes for Your Team

- **Auth/login for admin dashboard** can be added next (Django session or JWT)
- **Medicine images** are stored in `backend/media/medicines/`
- **Payment** is cash-only — no payment gateway needed
- **MongoDB** is connected via Djongo; schema is flexible
- The `/admin-dashboard` route has no auth yet — protect it before going live
