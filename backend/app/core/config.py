import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field, field_validator, model_validator
from typing import List, Union, Any

class Settings(BaseSettings):
    PROJECT_NAME: str = "Premium Task Management API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment Mode
    ENVIRONMENT: str = Field(default="development") # "development", "production"
    
    # CORS
    ALLOWED_ORIGINS: Union[List[str], str] = Field(default=["*"])
    
    # Database
    DATABASE_URL: str = Field(default="postgresql://postgres:postgres@localhost:5432/taskdb")
    
    # Security (No default fallback keys - Must be supplied via environment/env file!)
    JWT_SECRET_KEY: str
    JWT_REFRESH_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS Allowed Origins parsing
    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_allowed_origins(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            # If input is a JSON string array e.g. '["http://localhost"]'
            if v.startswith("[") and v.endswith("]"):
                import json
                try:
                    return json.loads(v)
                except Exception:
                    pass
            # Split comma-separated string
            return [x.strip() for x in v.split(",") if x.strip()]
        elif isinstance(v, list):
            return v
        return ["*"]

    # Production safety checks to enforce fail-fast behavior
    @model_validator(mode="after")
    def validate_production_settings(self) -> "Settings":
        # Force lower-case comparison for environment checks
        env_mode = self.ENVIRONMENT.strip().lower()
        
        # Enforce CORS restrictions in production
        if env_mode == "production":
            if "*" in self.ALLOWED_ORIGINS:
                raise ValueError(
                    "Security Violation: Wildcard '*' CORS origin is not permitted when ENVIRONMENT is set to 'production'."
                )
                
        # Enforce secret strength in production
        if env_mode == "production":
            if len(self.JWT_SECRET_KEY) < 32 or len(self.JWT_REFRESH_SECRET_KEY) < 32:
                raise ValueError(
                    "Security Violation: JWT Secret Keys must be at least 32 characters in production mode."
                )
                
        return self

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

try:
    settings = Settings()
except Exception as e:
    import sys
    print(f"\n[FATAL STARTUP ERROR] Settings validation failed: {str(e)}\n", file=sys.stderr)
    sys.exit(1)
