from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "NeuralLearn API"
    VERSION: str = "2.0.0"
    API_PREFIX: str = "/api"
    
    # Security
    JWT_SECRET: str = "super_secret_jwt_key_min_32_characters_long_neurallearn_2026"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 7
    
    # Database: Supports PostgreSQL (asyncpg) or SQLite (aiosqlite)
    # Default to local sqlite for immediate zero-config runs, switchable to Postgres via .env
    DATABASE_URL: str = "sqlite+aiosqlite:///./neurallearn.db"
    
    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "https://neural-learn-ai-powered.vercel.app",
        "https://neural-learn-ai-powered-p8rk6mheo-arpitawares-projects.vercel.app",
    ]
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
