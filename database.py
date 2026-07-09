import datetime
from sqlalchemy import create_engine, Column, Integer, Float, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

DATABASE_URL = "sqlite:///./fitcore.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    height = Column(Float, nullable=False)  # in cm
    weight = Column(Float, nullable=False)  # in kg
    activity_level = Column(String, nullable=False)  # sedentary, light, moderate, active, very-active
    experience = Column(String, nullable=False)  # beginner, intermediate, advanced
    goal = Column(String, nullable=False)  # weight-loss, muscle-gain, strength, etc.
    diet_preference = Column(String, nullable=False)  # vegetarian, non-vegetarian
    supplements_enabled = Column(Boolean, default=True)
    injuries = Column(String, nullable=True)  # comma-separated values (e.g., "knee pain, back issues")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    logs = relationship("DailyLog", back_populates="user", cascade="all, delete-orphan")
    coach_messages = relationship("CoachMessage", back_populates="user", cascade="all, delete-orphan")

class DailyLog(Base):
    __tablename__ = "daily_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    weight = Column(Float, nullable=True)
    calories_consumed = Column(Integer, default=0)
    protein_consumed = Column(Integer, default=0)
    water_consumed = Column(Float, default=0.0)  # in Liters
    sleep_logged = Column(Float, default=0.0)  # in hours
    workout_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="logs")

class CoachMessage(Base):
    __tablename__ = "coach_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    sender = Column(String, nullable=False)  # "user" or "coach"
    message_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="coach_messages")

def get_db():
    db = SessionLocal()
    try:
      yield db
    finally:
      db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
