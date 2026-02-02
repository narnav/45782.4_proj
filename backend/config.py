import os
 
class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "super-secret-key-change-me")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-super-secret-change-me")
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL", "sqlite:///quickart.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    RATELIMIT_DEFAULT = "200 per day;50 per hour"#os.environ.get("RATELIMIT_DEFAULT", "200 per day;50 per hour")
    RATELIMIT_STORAGE_URI = "memory://"#os.environ.get("RATELIMIT_STORAGE_URI", "memory://")
    LOG_FILE = os.environ.get("LOG_FILE", "logs/app.log")
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")
