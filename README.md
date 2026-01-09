# Barchart Clone

## Prerequisites
- Node.js (v18+)
- Python (v3.8+)

## Setup

1. **Install Frontend Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

## Running the Project

You need to run the backend and frontend in separate terminals.

### 1. Start Backend (WebSocket Server)
```bash
cd backend
uvicorn main:app --reload --port 8000
```
*   Server runs at: `http://localhost:8000`
*   WebSocket endpoint: `ws://localhost:8000/ws`

### 2. Start Frontend (React App)
```bash
cd frontend
npm run dev
```
*   App runs at: `http://localhost:5173` (or the port shown in terminal)

## features
- Real-time candlestick chart
- WebSocket data feed (mock data)
- Responsive dark mode UI
"# BarChart"
