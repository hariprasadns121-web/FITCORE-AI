from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict
import datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    age: int
    gender: str
    height: float
    weight: float
    activity_level: str
    experience: str
    goal: str
    diet_preference: str
    supplements_enabled: Optional[bool] = True
    injuries: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    name: str
    age: int
    gender: str
    height: float
    weight: float
    activity_level: str
    experience: str
    goal: str
    diet_preference: str
    supplements_enabled: bool
    injuries: Optional[str]
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class DailyLogCreate(BaseModel):
    date: str
    weight: Optional[float] = None
    calories_consumed: Optional[int] = 0
    protein_consumed: Optional[int] = 0
    water_consumed: Optional[float] = 0.0
    sleep_logged: Optional[float] = 0.0
    workout_completed: Optional[bool] = False

class DailyLogResponse(BaseModel):
    id: int
    user_id: int
    date: str
    weight: Optional[float]
    calories_consumed: int
    protein_consumed: int
    water_consumed: float
    sleep_logged: float
    workout_completed: bool
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class CoachMessageCreate(BaseModel):
    message_text: str

class CoachMessageResponse(BaseModel):
    id: int
    user_id: int
    sender: str
    message_text: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class MacroSplits(BaseModel):
    protein: int
    carbs: int
    fat: int

class MetricsSummaryResponse(BaseModel):
    bmi: float
    bmi_category: str
    bmr: int
    tdee: int
    target_calories: int
    macros: MacroSplits
    water_target: float
    sleep_target: float
    explanations: Dict[str, str]
