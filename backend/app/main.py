"""
backend/app/main.py
API FastAPI simples para simular o painel do loft.
Tudo fica em memoria para facilitar o entendimento.
"""

from datetime import datetime, timedelta
import os
from pathlib import Path
import random
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

# -----------------------------
# Configuracoes basicas
# -----------------------------

app = FastAPI(title="Smart Loft API", version="1.0.0")

# Caminho para o build do frontend (Vite).
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

# Permite configurar origens via variavel de ambiente.
# Exemplo: CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins_list = [origin.strip() for origin in cors_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Modelos (respostas e requisicoes)
# -----------------------------

class StatusResponse(BaseModel):
    online: bool
    wifi_connected: bool
    system_active: bool
    last_seen: str


class LightItem(BaseModel):
    id: int
    name: str
    on: bool


class LightsResponse(BaseModel):
    lights: List[LightItem]


class AllLightsRequest(BaseModel):
    state: bool


class AirConditionerResponse(BaseModel):
    on: bool
    temp: int = Field(ge=16, le=30)
    mode: str


class PowerRequest(BaseModel):
    on: bool


class TempRequest(BaseModel):
    temp: int = Field(ge=16, le=30)


class LockResponse(BaseModel):
    locked: bool
    auto_lock_at: Optional[str]


class EnergyResponse(BaseModel):
    kw_now: float
    kwh_today: float
    kwh_30d: float


# -----------------------------
# Armazenamento em memoria (simulacao)
# -----------------------------

# Aqui deixamos estados que simulam um banco ou um dispositivo real.
# Quando integrar ESP32, substitua essas variaveis por chamadas reais.
LIGHTS_STATE = [
    {"id": 1, "name": "Sala", "on": False},
    {"id": 2, "name": "Quarto", "on": False},
    {"id": 3, "name": "Cozinha", "on": False},
    {"id": 4, "name": "Banheiro", "on": False},
    {"id": 5, "name": "Escritório", "on": False},
    {"id": 6, "name": "Corredor", "on": False},
    {"id": 7, "name": "Varanda", "on": False},
    {"id": 8, "name": "Lavabo", "on": False},
]

AC_STATE = {"on": True, "temp": 22, "mode": "Auto"}

LOCK_STATE = {"locked": True, "auto_lock_at": None}

ENERGY_STATE = {"kw_now": 2.45, "kwh_today": 8.32, "kwh_30d": 7.5}

# -----------------------------
# Rotas da API
# -----------------------------

@app.get("/api/status", response_model=StatusResponse)
def get_status():
    # Em um sistema real, estes dados viriam do hardware ou broker IoT.
    return StatusResponse(
        online=True,
        wifi_connected=True,
        system_active=True,
        last_seen=datetime.utcnow().isoformat(),
    )


@app.get("/api/lights", response_model=LightsResponse)
def get_lights():
    return LightsResponse(lights=LIGHTS_STATE)


@app.post("/api/lights/{light_id}/toggle", response_model=LightsResponse)
def toggle_light(light_id: int):
    for light in LIGHTS_STATE:
        if light["id"] == light_id:
            light["on"] = not light["on"]
            return LightsResponse(lights=LIGHTS_STATE)

    raise HTTPException(status_code=404, detail="Luz não encontrada")


@app.post("/api/lights/all", response_model=LightsResponse)
def set_all_lights(payload: AllLightsRequest):
    for light in LIGHTS_STATE:
        light["on"] = payload.state

    return LightsResponse(lights=LIGHTS_STATE)


@app.get("/api/ac", response_model=AirConditionerResponse)
def get_ac():
    return AirConditionerResponse(**AC_STATE)


@app.post("/api/ac/power", response_model=AirConditionerResponse)
def set_ac_power(payload: PowerRequest):
    AC_STATE["on"] = payload.on
    return AirConditionerResponse(**AC_STATE)


@app.post("/api/ac/temp", response_model=AirConditionerResponse)
def set_ac_temp(payload: TempRequest):
    AC_STATE["temp"] = payload.temp
    return AirConditionerResponse(**AC_STATE)


@app.get("/api/lock", response_model=LockResponse)
def get_lock():
    # Se passou o tempo da trava automatica, travamos novamente.
    auto_lock_at = LOCK_STATE["auto_lock_at"]
    if auto_lock_at:
        target = datetime.fromisoformat(auto_lock_at)
        if datetime.utcnow() >= target:
            LOCK_STATE["locked"] = True
            LOCK_STATE["auto_lock_at"] = None

    return LockResponse(**LOCK_STATE)


@app.post("/api/lock/open", response_model=LockResponse)
def open_lock():
    # Simula abertura e agenda trava automatica em 15s.
    LOCK_STATE["locked"] = False
    LOCK_STATE["auto_lock_at"] = (datetime.utcnow() + timedelta(seconds=15)).isoformat()
    return LockResponse(**LOCK_STATE)


@app.get("/api/energy", response_model=EnergyResponse)
def get_energy():
    # Simula pequenas variacoes de energia.
    ENERGY_STATE["kw_now"] = max(0.3, min(4.8, ENERGY_STATE["kw_now"] + random.uniform(-0.2, 0.2)))
    ENERGY_STATE["kwh_today"] = max(0.1, ENERGY_STATE["kwh_today"] + random.uniform(0.01, 0.05))
    ENERGY_STATE["kwh_30d"] = max(0.1, ENERGY_STATE["kwh_30d"] + random.uniform(0.01, 0.03))

    # Arredondamos para manter valores amigaveis.
    return EnergyResponse(
        kw_now=round(ENERGY_STATE["kw_now"], 2),
        kwh_today=round(ENERGY_STATE["kwh_today"], 2),
        kwh_30d=round(ENERGY_STATE["kwh_30d"], 2),
    )


# -----------------------------
# Servir frontend em um unico servico (Render)
# -----------------------------

# Quando existir o build do frontend, servimos arquivos estaticos.
if FRONTEND_DIST.exists():
    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST / "assets"),
        name="assets",
    )

    @app.get("/", include_in_schema=False)
    def serve_index():
        return FileResponse(FRONTEND_DIST / "index.html")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        # Se o arquivo existir dentro do dist, servimos o arquivo real.
        file_path = (FRONTEND_DIST / full_path).resolve()
        if FRONTEND_DIST in file_path.parents and file_path.is_file():
            return FileResponse(file_path)

        # Para rotas do SPA, devolvemos o index.html.
        return FileResponse(FRONTEND_DIST / "index.html")
