import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Dict, Any


from database import get_db, init_db, User, DailyLog, CoachMessage
from schemas import UserCreate, UserLogin, UserResponse, DailyLogCreate, DailyLogResponse, CoachMessageCreate, CoachMessageResponse, MetricsSummaryResponse, MacroSplits
from ai_service import AIService

app = FastAPI(title="FitCore AI Backend", version="1.0.0")

# Enable CORS for cross-origin frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_db():
    init_db()

# Math calculation details helper
def get_metrics_summary(user: User) -> Dict[str, Any]:
    # BMI calculation
    height_m = user.height / 100.0
    bmi = float(round(user.weight / (height_m * height_m), 1))
    
    if bmi < 18.5:
        bmi_cat = "Underweight (WHO range: <18.5)"
    elif bmi < 25.0:
        bmi_cat = "Normal weight (WHO range: 18.5-24.9)"
    elif bmi < 30.0:
        bmi_cat = "Overweight (WHO range: 25.0-29.9)"
    else:
        bmi_cat = "Obese (WHO range: >=30.0)"

    # BMR calculation (Mifflin-St Jeor)
    if user.gender == "male":
        bmr = int(round(10 * user.weight + 6.25 * user.height - 5 * user.age + 5))
    else:
        bmr = int(round(10 * user.weight + 6.25 * user.height - 5 * user.age - 161))

    # TDEE
    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very-active": 1.9
    }
    tdee = int(round(bmr * multipliers.get(user.activity_level, 1.375)))

    # Target calories based on goal
    if user.goal == "weight-loss":
        target_calories = int(round(tdee - 500))
    elif user.goal == "fat-loss":
        target_calories = int(round(tdee - 400))
    elif user.goal == "muscle-gain":
        target_calories = int(round(tdee + 300))
    elif user.goal == "body-recomp":
        target_calories = int(round(tdee - 100))
    elif user.goal == "strength":
        target_calories = int(round(tdee + 150))
    else:
        target_calories = tdee

    # Cap targets for safety
    if user.gender == "male" and target_calories < 1500:
        target_calories = 1500
    if user.gender == "female" and target_calories < 1200:
        target_calories = 1200

    # Macro targets
    protein_factor = 2.0
    if user.experience == "beginner":
        protein_factor = 1.8
    elif user.experience == "advanced":
        protein_factor = 2.2
    
    protein = int(round(user.weight * protein_factor))
    fat_cals = target_calories * 0.25
    fat = int(round(fat_cals / 9))
    carb_cals = target_calories - (protein * 4 + fat * 9)
    carbs = int(round(carb_cals / 4))

    # Water & Sleep
    water = float(round(user.weight * 0.035, 1))
    if user.activity_level in ["active", "very-active"]:
        water += 0.5
    sleep = 8.5 if user.goal == "muscle-gain" or user.goal == "strength" else 8.0

    return {
        "bmi": bmi,
        "bmi_category": bmi_cat,
        "bmr": bmr,
        "tdee": tdee,
        "target_calories": target_calories,
        "macros": {"protein": protein, "carbs": carbs, "fat": fat},
        "water_target": water,
        "sleep_target": sleep,
        "explanations": {
            "BMI": "Body Mass Index: a screening of weight category relative to height.",
            "BMR": "Basal Metabolic Rate: calories burned at complete rest to support life.",
            "TDEE": "Total Daily Energy Expenditure: estimated daily caloric burn factoring activity level.",
            "Calorie Target": "Tailored energy budget to create deficit or surplus matching your goals."
        }
    }

# --- ROUTES ---

@app.post("/register", response_model=UserResponse)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check duplicate
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password dummy placeholder for MVP
    hashed_pw = f"hash_{user_in.password}"
    
    db_user = User(
        email=user_in.email,
        hashed_password=hashed_pw,
        name=user_in.name,
        age=user_in.age,
        gender=user_in.gender,
        height=user_in.height,
        weight=user_in.weight,
        activity_level=user_in.activity_level,
        experience=user_in.experience,
        goal=user_in.goal,
        diet_preference=user_in.diet_preference,
        supplements_enabled=user_in.supplements_enabled,
        injuries=user_in.injuries
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/login", response_model=UserResponse)
def login_user(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user or user.hashed_password != f"hash_{login_in.password}":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return user

@app.get("/users/{user_id}/metrics", response_model=MetricsSummaryResponse)
def fetch_user_metrics(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    metrics = get_metrics_summary(user)
    return MetricsSummaryResponse(
        bmi=metrics["bmi"],
        bmi_category=metrics["bmi_category"],
        bmr=metrics["bmr"],
        tdee=metrics["tdee"],
        target_calories=metrics["target_calories"],
        macros=MacroSplits(**metrics["macros"]),
        water_target=metrics["water_target"],
        sleep_target=metrics["sleep_target"],
        explanations=metrics["explanations"]
    )

@app.post("/users/{user_id}/workout")
def generate_workout(user_id: int, has_tools: bool = False, location: str = "home", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    profile = {
        "location": location,
        "experience": user.experience,
        "goal": user.goal,
        "injuries": user.injuries,
        "has_tools": has_tools
    }
    return AIService.generate_workout_plan(profile)

@app.post("/users/{user_id}/diet")
def generate_diet(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    import datetime
    today_str = datetime.date.today().isoformat()
    log = db.query(DailyLog).filter(DailyLog.user_id == user_id, DailyLog.date == today_str).first()
    workout_completed = log.workout_completed if log else False
    
    metrics = get_metrics_summary(user)
    profile = {
        "diet_preference": user.diet_preference,
        "supplements_enabled": user.supplements_enabled
    }
    return AIService.generate_diet_plan(profile, metrics["target_calories"], metrics["macros"], workout_completed=workout_completed)


@app.post("/users/{user_id}/coach")
def chat_with_coach(user_id: int, message: CoachMessageCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Log user message
    db_user_msg = CoachMessage(user_id=user_id, sender="user", message_text=message.message_text)
    db.add(db_user_msg)
    
    # Process NLP adaptations
    reply_data = AIService.get_coach_reply(message.message_text, [])
    
    # Log coach reply
    db_coach_msg = CoachMessage(user_id=user_id, sender="coach", message_text=reply_data["reply"])
    db.add(db_coach_msg)
    
    # If the coach reply updates user parameters (e.g. diet swaps)
    msg_lower = message.message_text.lower()
    if "vegan" in msg_lower:
        user.diet_preference = "vegetarian"
        db.commit()
    elif "vegetarian" in msg_lower:
        user.diet_preference = "vegetarian"
        db.commit()
    elif "non-vegetarian" in msg_lower or "meat" in msg_lower:
        user.diet_preference = "non-vegetarian"
        db.commit()

    db.commit()
    return {
        "reply": reply_data["reply"],
        "adaptation": reply_data["adaptation"]
    }

@app.get("/users/{user_id}/logs", response_model=List[DailyLogResponse])
def get_user_logs(user_id: int, db: Session = Depends(get_db)):
    return db.query(DailyLog).filter(DailyLog.user_id == user_id).order_by(DailyLog.date.asc()).all()

@app.post("/users/{user_id}/logs", response_model=DailyLogResponse)
def update_user_log(user_id: int, log_in: DailyLogCreate, db: Session = Depends(get_db)):
    # Check if entry for date already exists
    existing = db.query(DailyLog).filter(DailyLog.user_id == user_id, DailyLog.date == log_in.date).first()
    
    if existing:
        if log_in.weight is not None:
            existing.weight = log_in.weight
            # Update user baseline weight
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                user.weight = log_in.weight
        existing.calories_consumed += log_in.calories_consumed
        existing.protein_consumed += log_in.protein_consumed
        existing.water_consumed += log_in.water_consumed
        if log_in.sleep_logged:
            existing.sleep_logged = log_in.sleep_logged
        if log_in.workout_completed is not None:
            existing.workout_completed = log_in.workout_completed
        db.commit()
        db.refresh(existing)
        return existing
    else:
        db_log = DailyLog(
            user_id=user_id,
            date=log_in.date,
            weight=log_in.weight,
            calories_consumed=log_in.calories_consumed,
            protein_consumed=log_in.protein_consumed,
            water_consumed=log_in.water_consumed,
            sleep_logged=log_in.sleep_logged,
            workout_completed=log_in.workout_completed
        )
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log

# Serve Static Files for root Web App
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

@app.get("/")
def get_index():
    return FileResponse(os.path.join(BASE_DIR, "index.html"))

@app.get("/style.css")
def get_style():
    return FileResponse(os.path.join(BASE_DIR, "style.css"))

@app.get("/app.js")
def get_app_js():
    return FileResponse(os.path.join(BASE_DIR, "app.js"))

