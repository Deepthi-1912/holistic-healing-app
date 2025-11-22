from fastapi import FastAPI, APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
from agora_token_builder import RtcTokenBuilder
import pytz

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

SECRET_KEY = os.environ.get('SECRET_KEY')
ALGORITHM = os.environ.get('ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get('ACCESS_TOKEN_EXPIRE_MINUTES', 1440))

# Agora Config
AGORA_APP_ID = os.environ.get('AGORA_APP_ID')
AGORA_APP_CERTIFICATE = os.environ.get('AGORA_APP_CERTIFICATE')
AGORA_TOKEN_EXPIRE = int(os.environ.get('AGORA_TOKEN_EXPIRE_SECONDS', 3600))

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str  # 'doctor' or 'patient'

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class AppointmentCreate(BaseModel):
    doctor_id: str
    patient_id: str
    scheduled_time: str  # ISO format in EST
    notes: Optional[str] = None

class AppointmentResponse(BaseModel):
    id: str
    doctor_id: str
    patient_id: str
    scheduled_time: str
    status: str
    channel_name: str
    notes: Optional[str]
    created_at: str

class SymptomCreate(BaseModel):
    patient_id: str
    symptom_name: str
    severity: int  # 1-10
    notes: Optional[str] = None

class SymptomResponse(BaseModel):
    id: str
    patient_id: str
    symptom_name: str
    severity: int
    notes: Optional[str]
    recorded_at: str

class HabitCreate(BaseModel):
    patient_id: str
    habit_name: str
    completed: bool

class HabitResponse(BaseModel):
    id: str
    patient_id: str
    habit_name: str
    completed: bool
    date: str

class PrescriptionCreate(BaseModel):
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str] = None
    medicine_name: str
    potency: str
    dosage: str
    duration: str
    repertory_reference: Optional[str] = None
    notes: Optional[str] = None

class PrescriptionResponse(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    appointment_id: Optional[str]
    medicine_name: str
    potency: str
    dosage: str
    duration: str
    repertory_reference: Optional[str]
    notes: Optional[str]
    created_at: str

class DietChartCreate(BaseModel):
    patient_id: str
    doctor_id: str
    breakfast: str
    lunch: str
    dinner: str
    snacks: Optional[str] = None
    foods_to_avoid: str
    foods_to_include: str
    notes: Optional[str] = None

class DietChartResponse(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    breakfast: str
    lunch: str
    dinner: str
    snacks: Optional[str]
    foods_to_avoid: str
    foods_to_include: str
    notes: Optional[str]
    created_at: str

class CaseHistoryCreate(BaseModel):
    patient_id: str
    chief_complaint: str
    present_complaints: str
    duration: str
    history_present_illness: str
    past_medical_history: str
    family_history: str
    personal_history: str
    general_symptoms: str
    mental_emotional_state: str
    modalities: str
    physical_examination: str
    lab_reports: Optional[str] = None
    provisional_diagnosis: str
    diet_plan: str
    status: str = "active"  # active or inactive

class CaseHistoryResponse(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    chief_complaint: str
    present_complaints: str
    duration: str
    history_present_illness: str
    past_medical_history: str
    family_history: str
    personal_history: str
    general_symptoms: str
    mental_emotional_state: str
    modalities: str
    physical_examination: str
    lab_reports: Optional[str]
    provisional_diagnosis: str
    diet_plan: str
    status: str
    created_at: str

class DietComplianceCreate(BaseModel):
    patient_id: str
    date: str
    morning: bool
    afternoon: bool
    evening: bool
    notes: Optional[str] = None

class DietComplianceResponse(BaseModel):
    id: str
    patient_id: str
    date: str
    morning: bool
    afternoon: bool
    evening: bool
    notes: Optional[str]

class AgoraTokenRequest(BaseModel):
    channel_name: str
    uid: int

class AgoraTokenResponse(BaseModel):
    token: str
    channel_name: str
    uid: int

# Helper Functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def generate_agora_token(channel_name: str, uid: int) -> str:
    expiration_time = int(datetime.now().timestamp()) + AGORA_TOKEN_EXPIRE
    token = RtcTokenBuilder.buildTokenWithUid(
        AGORA_APP_ID,
        AGORA_APP_CERTIFICATE,
        channel_name,
        uid,
        1,  # Role_Publisher
        expiration_time
    )
    return token

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pwd = hash_password(user_data.password)
    
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password": hashed_pwd,
        "full_name": user_data.full_name,
        "role": user_data.role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    access_token = create_access_token({"sub": user_id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user_id,
            email=user_data.email,
            full_name=user_data.full_name,
            role=user_data.role,
            created_at=user_doc["created_at"]
        )
    }

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": user["id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user["id"],
            email=user["email"],
            full_name=user["full_name"],
            role=user["role"],
            created_at=user["created_at"]
        )
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        full_name=current_user["full_name"],
        role=current_user["role"],
        created_at=current_user["created_at"]
    )

# Appointments
@api_router.post("/appointments", response_model=AppointmentResponse)
async def create_appointment(appointment: AppointmentCreate, current_user = Depends(get_current_user)):
    appointment_id = str(uuid.uuid4())
    channel_name = f"consultation_{appointment_id[:8]}"
    
    doc = {
        "id": appointment_id,
        "doctor_id": appointment.doctor_id,
        "patient_id": appointment.patient_id,
        "scheduled_time": appointment.scheduled_time,
        "status": "scheduled",
        "channel_name": channel_name,
        "notes": appointment.notes,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.appointments.insert_one(doc)
    
    return AppointmentResponse(**doc)

@api_router.get("/appointments", response_model=List[AppointmentResponse])
async def get_appointments(current_user = Depends(get_current_user)):
    query = {}
    if current_user["role"] == "doctor":
        query["doctor_id"] = current_user["id"]
    else:
        query["patient_id"] = current_user["id"]
    
    appointments = await db.appointments.find(query, {"_id": 0}).to_list(1000)
    return [AppointmentResponse(**a) for a in appointments]

@api_router.get("/appointments/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(appointment_id: str, current_user = Depends(get_current_user)):
    appointment = await db.appointments.find_one({"id": appointment_id}, {"_id": 0})
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return AppointmentResponse(**appointment)

@api_router.patch("/appointments/{appointment_id}/status")
async def update_appointment_status(appointment_id: str, status: str, current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can update status")
    
    await db.appointments.update_one(
        {"id": appointment_id},
        {"$set": {"status": status}}
    )
    return {"message": "Status updated"}

# Symptoms
@api_router.post("/symptoms", response_model=SymptomResponse)
async def create_symptom(symptom: SymptomCreate, current_user = Depends(get_current_user)):
    symptom_id = str(uuid.uuid4())
    doc = {
        "id": symptom_id,
        "patient_id": symptom.patient_id,
        "symptom_name": symptom.symptom_name,
        "severity": symptom.severity,
        "notes": symptom.notes,
        "recorded_at": datetime.now(timezone.utc).isoformat()
    }
    await db.symptoms.insert_one(doc)
    return SymptomResponse(**doc)

@api_router.get("/symptoms", response_model=List[SymptomResponse])
async def get_symptoms(patient_id: str, current_user = Depends(get_current_user)):
    symptoms = await db.symptoms.find({"patient_id": patient_id}, {"_id": 0}).to_list(1000)
    return [SymptomResponse(**s) for s in symptoms]

# Habits
@api_router.post("/habits", response_model=HabitResponse)
async def create_habit(habit: HabitCreate, current_user = Depends(get_current_user)):
    habit_id = str(uuid.uuid4())
    doc = {
        "id": habit_id,
        "patient_id": habit.patient_id,
        "habit_name": habit.habit_name,
        "completed": habit.completed,
        "date": datetime.now(timezone.utc).date().isoformat()
    }
    await db.habits.insert_one(doc)
    return HabitResponse(**doc)

@api_router.get("/habits", response_model=List[HabitResponse])
async def get_habits(patient_id: str, current_user = Depends(get_current_user)):
    habits = await db.habits.find({"patient_id": patient_id}, {"_id": 0}).to_list(1000)
    return [HabitResponse(**h) for h in habits]

# Prescriptions
@api_router.post("/prescriptions", response_model=PrescriptionResponse)
async def create_prescription(prescription: PrescriptionCreate, current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create prescriptions")
    
    prescription_id = str(uuid.uuid4())
    doc = {
        "id": prescription_id,
        "patient_id": prescription.patient_id,
        "doctor_id": prescription.doctor_id,
        "appointment_id": prescription.appointment_id,
        "medicine_name": prescription.medicine_name,
        "potency": prescription.potency,
        "dosage": prescription.dosage,
        "duration": prescription.duration,
        "repertory_reference": prescription.repertory_reference,
        "notes": prescription.notes,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.prescriptions.insert_one(doc)
    return PrescriptionResponse(**doc)

@api_router.get("/prescriptions", response_model=List[PrescriptionResponse])
async def get_prescriptions(patient_id: Optional[str] = None, current_user = Depends(get_current_user)):
    query = {}
    if current_user["role"] == "patient":
        query["patient_id"] = current_user["id"]
    elif patient_id:
        query["patient_id"] = patient_id
    else:
        query["doctor_id"] = current_user["id"]
    
    prescriptions = await db.prescriptions.find(query, {"_id": 0}).to_list(1000)
    return [PrescriptionResponse(**p) for p in prescriptions]

# Diet Charts
@api_router.post("/diet-charts", response_model=DietChartResponse)
async def create_diet_chart(diet_chart: DietChartCreate, current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create diet charts")
    
    diet_id = str(uuid.uuid4())
    doc = {
        "id": diet_id,
        "patient_id": diet_chart.patient_id,
        "doctor_id": diet_chart.doctor_id,
        "breakfast": diet_chart.breakfast,
        "lunch": diet_chart.lunch,
        "dinner": diet_chart.dinner,
        "snacks": diet_chart.snacks,
        "foods_to_avoid": diet_chart.foods_to_avoid,
        "foods_to_include": diet_chart.foods_to_include,
        "notes": diet_chart.notes,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.diet_charts.insert_one(doc)
    return DietChartResponse(**doc)

@api_router.get("/diet-charts", response_model=List[DietChartResponse])
async def get_diet_charts(patient_id: Optional[str] = None, current_user = Depends(get_current_user)):
    query = {}
    if current_user["role"] == "patient":
        query["patient_id"] = current_user["id"]
    elif patient_id:
        query["patient_id"] = patient_id
    
    diet_charts = await db.diet_charts.find(query, {"_id": 0}).to_list(1000)
    return [DietChartResponse(**d) for d in diet_charts]

# Agora Token Generation
@api_router.post("/agora/token", response_model=AgoraTokenResponse)
async def get_agora_token(request: AgoraTokenRequest, current_user = Depends(get_current_user)):
    token = generate_agora_token(request.channel_name, request.uid)
    return AgoraTokenResponse(
        token=token,
        channel_name=request.channel_name,
        uid=request.uid
    )

# Doctors List
@api_router.get("/doctors", response_model=List[UserResponse])
async def get_doctors():
    doctors = await db.users.find({"role": "doctor"}, {"_id": 0, "password": 0}).to_list(1000)
    return [UserResponse(**d) for d in doctors]

# Patients List (for doctors)
@api_router.get("/patients", response_model=List[UserResponse])
async def get_patients(current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can view patients list")
    
    # Get patients who have appointments with this doctor
    appointments = await db.appointments.find({"doctor_id": current_user["id"]}, {"_id": 0}).to_list(1000)
    patient_ids = list(set([a["patient_id"] for a in appointments]))
    
    if not patient_ids:
        return []
    
    patients = await db.users.find({"id": {"$in": patient_ids}}, {"_id": 0, "password": 0}).to_list(1000)
    return [UserResponse(**p) for p in patients]

# Case History Management
@api_router.post("/cases", response_model=CaseHistoryResponse)
async def create_case_history(case: CaseHistoryCreate, current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create case histories")
    
    case_id = str(uuid.uuid4())
    doc = {
        "id": case_id,
        "patient_id": case.patient_id,
        "doctor_id": current_user["id"],
        "chief_complaint": case.chief_complaint,
        "present_complaints": case.present_complaints,
        "duration": case.duration,
        "history_present_illness": case.history_present_illness,
        "past_medical_history": case.past_medical_history,
        "family_history": case.family_history,
        "personal_history": case.personal_history,
        "general_symptoms": case.general_symptoms,
        "mental_emotional_state": case.mental_emotional_state,
        "modalities": case.modalities,
        "physical_examination": case.physical_examination,
        "lab_reports": case.lab_reports,
        "provisional_diagnosis": case.provisional_diagnosis,
        "diet_plan": case.diet_plan,
        "status": case.status,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.cases.insert_one(doc)
    return CaseHistoryResponse(**doc)

@api_router.get("/cases", response_model=List[CaseHistoryResponse])
async def get_cases(patient_id: Optional[str] = None, current_user = Depends(get_current_user)):
    query = {}
    if current_user["role"] == "doctor":
        if patient_id:
            query["patient_id"] = patient_id
        else:
            query["doctor_id"] = current_user["id"]
    else:
        query["patient_id"] = current_user["id"]
    
    cases = await db.cases.find(query, {"_id": 0}).to_list(1000)
    return [CaseHistoryResponse(**c) for c in cases]

@api_router.get("/cases/{case_id}", response_model=CaseHistoryResponse)
async def get_case(case_id: str, current_user = Depends(get_current_user)):
    case = await db.cases.find_one({"id": case_id}, {"_id": 0})
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return CaseHistoryResponse(**case)

@api_router.patch("/cases/{case_id}/status")
async def update_case_status(case_id: str, status: str, current_user = Depends(get_current_user)):
    if current_user["role"] != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can update case status")
    
    await db.cases.update_one(
        {"id": case_id},
        {"$set": {"status": status}}
    )
    return {"message": "Status updated"}

# Diet Compliance Tracking
@api_router.post("/diet-compliance", response_model=DietComplianceResponse)
async def create_diet_compliance(compliance: DietComplianceCreate, current_user = Depends(get_current_user)):
    compliance_id = str(uuid.uuid4())
    doc = {
        "id": compliance_id,
        "patient_id": compliance.patient_id,
        "date": compliance.date,
        "morning": compliance.morning,
        "afternoon": compliance.afternoon,
        "evening": compliance.evening,
        "notes": compliance.notes
    }
    
    # Check if entry already exists for this date
    existing = await db.diet_compliance.find_one({
        "patient_id": compliance.patient_id,
        "date": compliance.date
    })
    
    if existing:
        await db.diet_compliance.update_one(
            {"patient_id": compliance.patient_id, "date": compliance.date},
            {"$set": doc}
        )
        return DietComplianceResponse(**doc)
    else:
        await db.diet_compliance.insert_one(doc)
        return DietComplianceResponse(**doc)

@api_router.get("/diet-compliance", response_model=List[DietComplianceResponse])
async def get_diet_compliance(patient_id: str, current_user = Depends(get_current_user)):
    compliance_records = await db.diet_compliance.find({"patient_id": patient_id}, {"_id": 0}).to_list(1000)
    return [DietComplianceResponse(**c) for c in compliance_records]

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()