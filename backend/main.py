from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import json
import asyncio
import random
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "healthy", "service": "Barchart Clone Backend"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    
    # Mock data generator parameters
    price = 150.0
    
    try:
        while True:
            # Simulate price movement
            change = random.uniform(-0.5, 0.5)
            price += change
            
            # Create a simplified OHLC candle update (simulating real-time tick)
            # For a real chart, we'd aggregate these. For now, sending simple ticks or 1s updates.
            data = {
                "time": int(datetime.now().timestamp()), # Unix timestamp
                "price": round(price, 2)
            }
            
            await websocket.send_text(json.dumps(data))
            await asyncio.sleep(1) # Send update every 1 second
    except Exception as e:
        print(f"Connection closed: {e}")
