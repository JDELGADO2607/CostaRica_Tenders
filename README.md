# CostaRica_Tenders

Webscrapping and a useful application to register and visualize tenders from Costa Rica.

## Prerequisites

- Node.js (v18+)
- MySQL/MariaDB database configured and running
- Python 3 + Selenium (for the scraper)

## Project Structure

```
├── src/                  # Backend API (Express.js)
├── scrapper/             # SICOP web scraper (Python/Selenium)
├── frontend/             # Frontend dashboard (React + Vite + Tailwind CSS)
└── docs/plans/           # Implementation plans
```

## Setup

### 1. Clone and install backend

```bash
git clone https://github.com/JDELGADO2607/CostaRica_Tenders.git
cd CostaRica_Tenders
git checkout Project
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database_name
JWT_SECRET=your_jwt_secret
PORT=3000
```

### 3. Start the backend

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api`.

### 4. Install and start the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

### 5. Build frontend for production

```bash
cd frontend
npm run build
```

Output will be in `frontend/dist/`.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/empresa/register` | No | Register a new empresa |
| POST | `/api/empresa/login` | No | Login and get JWT token |
| POST | `/api/empresa/logout` | Yes | Invalidate current token |
| GET | `/api/empresa/products` | Yes | List empresa's registered products |
| POST | `/api/empresa/products` | Yes | Register a product to empresa |
| DELETE | `/api/empresa/products/:prodId` | Yes | Remove a product from empresa |
| GET | `/api/tenders` | Yes | Get relevant tenders for empresa |
| GET | `/api/tenders/:id` | Yes | Get tender details with products |
| GET | `/api/products/search?query=` | Yes | Search product catalog |

## Frontend Pages

- `/login` — Email/password authentication
- `/register` — New empresa registration
- `/` — Home with top 5 suggested tenders
- `/busqueda` — Full tenders table with status badges
- `/licitacion/:id` — Tender detail with requested products
- `/productos` — Product catalog management (add/remove)
