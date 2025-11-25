# Crypto Price Tracker
## Getting Started

### Backend & Database (Docker)

Start the backend and PostgreSQL database with Docker:

```bash
docker compose build
docker compose up
```

The backend will be running on `http://localhost:3000`.

### Frontend (Local)

Run the frontend locally:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## What It Does

- Tracks cryptocurrency prices from CoinGecko
- Updates prices every 10 seconds
- Shows last 10 price history
- Add/remove coins to track
- Visual trend indicators (up/down arrows)


