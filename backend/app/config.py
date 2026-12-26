from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    # API Keys
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    FRONTEND_URL: str = ""
    
    # App settings
    APP_NAME: str = "Arnav Tomar AI Portfolio"
    DEBUG: bool = False
    
    # Memory settings
    MAX_MEMORY_MESSAGES: int = 10  # 5 exchanges = 10 messages
    
    # Paths
    BASE_DIR: str = os.path.dirname(os.path.abspath(__file__))  # app/
    DATA_DIR: str = os.path.join(BASE_DIR, "data")
    KNOWLEDGE_DIR: str = os.path.join(DATA_DIR, "knowledge")
    
    class Config:
        env_file = ".env"
        extra = "ignore"
        case_sensitive = True

settings = Settings()
