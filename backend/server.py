from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Sales Funnel Phases
SALES_PHASES = [
    {"id": 1, "name": "Prospección", "color": "#3b82f6"},
    {"id": 2, "name": "Visita/Reunión", "color": "#8b5cf6"},
    {"id": 3, "name": "Propuesta", "color": "#06b6d4"},
    {"id": 4, "name": "Demostración", "color": "#10b981"},
    {"id": 5, "name": "Negociación", "color": "#f59e0b"},
    {"id": 6, "name": "Evaluación Cliente", "color": "#ef4444"},
    {"id": 7, "name": "Seguimiento Cierre", "color": "#ec4899"},
    {"id": 8, "name": "Aprobación Verbal", "color": "#14b8a6"},
    {"id": 9, "name": "Documentación", "color": "#6366f1"},
    {"id": 10, "name": "Contrato Firma", "color": "#22c55e"},
    {"id": 11, "name": "Radicada", "color": "#16a34a"},
    {"id": 12, "name": "Aplazada", "color": "#f97316"},
    {"id": 13, "name": "Cancelada", "color": "#dc2626"},
]

ORIGINS = [
    "INTELFON", "MKT SEG", "POR EJECUTIVO", "MKT", "REFERIDO", "WEB", "OTRO"
]

CATEGORIES = [
    "Nueva", "Renovación", "Migración", "Adición", "Reactivación", 
    "Reconexión", "NFC", "AVL Tracker", "Soluciones", "Video Monitor"
]

# Define Models
class OpportunityBase(BaseModel):
    cod_pi: Optional[str] = None
    no_formulario: Optional[str] = None
    cl_rp: Optional[str] = None
    nombre_oportunidad: str
    agente_ventas: str
    fase_venta: int = Field(ge=1, le=13, default=1)
    probabilidad: int = Field(ge=0, le=100, default=0)
    origen: str = "OTRO"
    categoria: str = "Nueva"
    ano: int = Field(default_factory=lambda: datetime.now().year)
    mes: int = Field(ge=1, le=12, default_factory=lambda: datetime.now().month)
    unidades_previstas: int = 0
    forecast: bool = True
    precio: float = 0.0
    total_equipo: float = 0.0
    total_ingreso: float = 0.0
    estado: str = "NUEVO"
    plan: Optional[str] = None
    fecha_cierre: Optional[str] = None
    fecha_seguimiento: Optional[str] = None
    notas: Optional[str] = None

class OpportunityCreate(OpportunityBase):
    pass

class OpportunityUpdate(BaseModel):
    cod_pi: Optional[str] = None
    no_formulario: Optional[str] = None
    cl_rp: Optional[str] = None
    nombre_oportunidad: Optional[str] = None
    agente_ventas: Optional[str] = None
    fase_venta: Optional[int] = None
    probabilidad: Optional[int] = None
    origen: Optional[str] = None
    categoria: Optional[str] = None
    ano: Optional[int] = None
    mes: Optional[int] = None
    unidades_previstas: Optional[int] = None
    forecast: Optional[bool] = None
    precio: Optional[float] = None
    total_equipo: Optional[float] = None
    total_ingreso: Optional[float] = None
    estado: Optional[str] = None
    plan: Optional[str] = None
    fecha_cierre: Optional[str] = None
    fecha_seguimiento: Optional[str] = None
    notas: Optional[str] = None

class Opportunity(OpportunityBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PhaseUpdate(BaseModel):
    fase_venta: int = Field(ge=1, le=13)

# Routes
@api_router.get("/")
async def root():
    return {"message": "Sales Funnel API"}

@api_router.get("/phases")
async def get_phases():
    return SALES_PHASES

@api_router.get("/origins")
async def get_origins():
    return ORIGINS

@api_router.get("/categories")
async def get_categories():
    return CATEGORIES

@api_router.get("/agents")
async def get_agents():
    agents = await db.opportunities.distinct("agente_ventas")
    if not agents:
        return ["Ana García", "Carlos Rodríguez", "Elena Martínez", "Miguel López", "Silvia Conde"]
    return agents

# Opportunities CRUD
@api_router.post("/opportunities", response_model=Opportunity)
async def create_opportunity(input_data: OpportunityCreate):
    opp_dict = input_data.model_dump()
    opp_obj = Opportunity(**opp_dict)
    
    doc = opp_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.opportunities.insert_one(doc)
    return opp_obj

@api_router.get("/opportunities", response_model=List[Opportunity])
async def get_opportunities(
    agente: Optional[str] = None,
    fase: Optional[int] = None,
    origen: Optional[str] = None,
    categoria: Optional[str] = None,
    ano: Optional[int] = None,
    mes: Optional[int] = None,
    forecast: Optional[bool] = None
):
    query = {}
    if agente:
        query["agente_ventas"] = agente
    if fase:
        query["fase_venta"] = fase
    if origen:
        query["origen"] = origen
    if categoria:
        query["categoria"] = categoria
    if ano:
        query["ano"] = ano
    if mes:
        query["mes"] = mes
    if forecast is not None:
        query["forecast"] = forecast
    
    opportunities = await db.opportunities.find(query, {"_id": 0}).to_list(1000)
    
    for opp in opportunities:
        if isinstance(opp.get('created_at'), str):
            opp['created_at'] = datetime.fromisoformat(opp['created_at'])
        if isinstance(opp.get('updated_at'), str):
            opp['updated_at'] = datetime.fromisoformat(opp['updated_at'])
    
    return opportunities

@api_router.get("/opportunities/{opp_id}", response_model=Opportunity)
async def get_opportunity(opp_id: str):
    opp = await db.opportunities.find_one({"id": opp_id}, {"_id": 0})
    if not opp:
        raise HTTPException(status_code=404, detail="Oportunidad no encontrada")
    
    if isinstance(opp.get('created_at'), str):
        opp['created_at'] = datetime.fromisoformat(opp['created_at'])
    if isinstance(opp.get('updated_at'), str):
        opp['updated_at'] = datetime.fromisoformat(opp['updated_at'])
    
    return opp

@api_router.put("/opportunities/{opp_id}", response_model=Opportunity)
async def update_opportunity(opp_id: str, input_data: OpportunityUpdate):
    update_dict = {k: v for k, v in input_data.model_dump().items() if v is not None}
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    result = await db.opportunities.update_one(
        {"id": opp_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Oportunidad no encontrada")
    
    return await get_opportunity(opp_id)

@api_router.patch("/opportunities/{opp_id}/phase", response_model=Opportunity)
async def update_opportunity_phase(opp_id: str, phase_data: PhaseUpdate):
    result = await db.opportunities.update_one(
        {"id": opp_id},
        {"$set": {
            "fase_venta": phase_data.fase_venta,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Oportunidad no encontrada")
    
    return await get_opportunity(opp_id)

@api_router.delete("/opportunities/{opp_id}")
async def delete_opportunity(opp_id: str):
    result = await db.opportunities.delete_one({"id": opp_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Oportunidad no encontrada")
    return {"message": "Oportunidad eliminada"}

# Dashboard Stats
@api_router.get("/stats/dashboard")
async def get_dashboard_stats():
    pipeline_total = [
        {"$group": {
            "_id": None,
            "total_opportunities": {"$sum": 1},
            "total_value": {"$sum": "$total_ingreso"},
            "total_units": {"$sum": "$unidades_previstas"},
            "avg_probability": {"$avg": "$probabilidad"}
        }}
    ]
    
    pipeline_by_phase = [
        {"$group": {
            "_id": "$fase_venta",
            "count": {"$sum": 1},
            "value": {"$sum": "$total_ingreso"}
        }},
        {"$sort": {"_id": 1}}
    ]
    
    pipeline_by_agent = [
        {"$group": {
            "_id": "$agente_ventas",
            "count": {"$sum": 1},
            "value": {"$sum": "$total_ingreso"},
            "units": {"$sum": "$unidades_previstas"}
        }},
        {"$sort": {"value": -1}},
        {"$limit": 10}
    ]
    
    pipeline_by_origin = [
        {"$group": {
            "_id": "$origen",
            "count": {"$sum": 1}
        }}
    ]
    
    pipeline_by_month = [
        {"$group": {
            "_id": {"ano": "$ano", "mes": "$mes"},
            "count": {"$sum": 1},
            "value": {"$sum": "$total_ingreso"}
        }},
        {"$sort": {"_id.ano": 1, "_id.mes": 1}},
        {"$limit": 12}
    ]
    
    pipeline_forecast = [
        {"$match": {"forecast": True, "fase_venta": {"$lte": 10}}},
        {"$group": {
            "_id": None,
            "forecast_value": {"$sum": "$total_ingreso"},
            "forecast_count": {"$sum": 1}
        }}
    ]
    
    total_result = await db.opportunities.aggregate(pipeline_total).to_list(1)
    by_phase = await db.opportunities.aggregate(pipeline_by_phase).to_list(20)
    by_agent = await db.opportunities.aggregate(pipeline_by_agent).to_list(10)
    by_origin = await db.opportunities.aggregate(pipeline_by_origin).to_list(20)
    by_month = await db.opportunities.aggregate(pipeline_by_month).to_list(12)
    forecast_result = await db.opportunities.aggregate(pipeline_forecast).to_list(1)
    
    # Get distinct agents count
    agents = await db.opportunities.distinct("agente_ventas")
    
    totals = total_result[0] if total_result else {
        "total_opportunities": 0,
        "total_value": 0,
        "total_units": 0,
        "avg_probability": 0
    }
    
    forecast = forecast_result[0] if forecast_result else {
        "forecast_value": 0,
        "forecast_count": 0
    }
    
    # Calculate conversion rate (closed / total)
    closed = await db.opportunities.count_documents({"fase_venta": 11})
    total = await db.opportunities.count_documents({})
    conversion_rate = (closed / total * 100) if total > 0 else 0
    
    return {
        "totals": {
            **totals,
            "active_agents": len(agents),
            "conversion_rate": round(conversion_rate, 1)
        },
        "forecast": forecast,
        "by_phase": [
            {
                "phase": item["_id"],
                "phase_name": next((p["name"] for p in SALES_PHASES if p["id"] == item["_id"]), ""),
                "count": item["count"],
                "value": item["value"]
            }
            for item in by_phase
        ],
        "by_agent": [
            {
                "agent": item["_id"],
                "count": item["count"],
                "value": item["value"],
                "units": item["units"]
            }
            for item in by_agent
        ],
        "by_origin": [
            {"origin": item["_id"], "count": item["count"]}
            for item in by_origin
        ],
        "by_month": [
            {
                "year": item["_id"]["ano"],
                "month": item["_id"]["mes"],
                "count": item["count"],
                "value": item["value"]
            }
            for item in by_month
        ]
    }

# Webhook endpoint for Power Automate / SharePoint
@api_router.post("/webhook/opportunity")
async def webhook_create_opportunity(input_data: OpportunityCreate):
    """
    Endpoint para recibir datos desde Power Automate cuando se crea
    un nuevo prospecto en SharePoint/Excel
    """
    return await create_opportunity(input_data)

# Seed data endpoint (for demo)
@api_router.post("/seed")
async def seed_data():
    """Crear datos de demostración"""
    import random
    
    # Check if data already exists
    count = await db.opportunities.count_documents({})
    if count > 0:
        return {"message": f"Ya existen {count} oportunidades"}
    
    agents = ["Ana García", "Carlos Rodríguez", "Elena Martínez", "Miguel López", "Silvia Conde"]
    companies = [
        "GRUPO GALATAS S.A.", "CORPORACIÓN VIGILANCIA EL ESPÍA", "MEGA EXPORT S.A.",
        "YO CARGO S.A.", "CENTRO TÁCTICO DE SEGURIDAD", "BLUE OCEAN SEAFOOD",
        "SERVICIOS DE SEGURIDAD ESPECIALIZADA", "GRUPO G7 SEGURIDAD",
        "CIPRESES Y PINOS S.A.", "BANCO DE LOS TRABAJADORES",
        "MUNICIPALIDAD SAN JUAN", "SEGURIDAD GEDEON S.A.",
        "FERROCARRILES DE GUATEMALA", "POLLO CAMPERO S.A.",
        "INDUSTRIAS SAN MIGUEL", "COOPERATIVA FLOMITAX"
    ]
    
    sample_data = []
    for i in range(50):
        fase = random.randint(1, 13)
        prob_by_phase = {1: 10, 2: 20, 3: 30, 4: 40, 5: 50, 6: 60, 7: 70, 8: 80, 9: 85, 10: 90, 11: 100, 12: 0, 13: 0}
        base_prob = prob_by_phase.get(fase, 50)
        prob_variation = random.randint(-5, 5)
        final_prob = max(0, min(100, base_prob + prob_variation))
        
        sample_data.append({
            "cod_pi": f"CL{str(i+1).zfill(6)}",
            "no_formulario": f"{i+1}",
            "cl_rp": f"CL{str(i+1).zfill(6)}-1",
            "nombre_oportunidad": random.choice(companies),
            "agente_ventas": random.choice(agents),
            "fase_venta": fase,
            "probabilidad": final_prob,
            "origen": random.choice(ORIGINS),
            "categoria": random.choice(CATEGORIES),
            "ano": random.choice([2024, 2025]),
            "mes": random.randint(1, 12),
            "unidades_previstas": random.randint(1, 100),
            "forecast": fase <= 10,
            "precio": round(random.uniform(500, 5000), 2),
            "total_equipo": round(random.uniform(1000, 50000), 2),
            "total_ingreso": round(random.uniform(5000, 100000), 2),
            "estado": "NUEVO" if fase < 11 else ("CERRADO" if fase == 11 else "INACTIVO"),
            "plan": random.choice(["PLAN-1", "PLAN-2", "VOZ + GPS", "BÁSICO", "PREMIUM"]),
            "fecha_cierre": f"{random.choice([2024, 2025])}-{str(random.randint(1,12)).zfill(2)}",
            "notas": None
        })
    
    for data in sample_data:
        await create_opportunity(OpportunityCreate(**data))
    
    return {"message": f"Se crearon {len(sample_data)} oportunidades de demostración"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
