import os


class Config:
    SECRET_KEY = os.getenv("JWT_SECRET", "change_me")
    JWT_EXPIRES = int(os.getenv("JWT_EXPIRES", "3600"))
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:80")
    FRONTEND_URLS = [
        url.strip()
        for url in os.getenv("FRONTEND_URLS", FRONTEND_URL).split(",")
        if url.strip()
    ]
    INIT_DB = os.getenv("INIT_DB", "true").lower() == "true"
    FORCE_SEED = os.getenv("FORCE_SEED", "false").lower() == "true"

    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "5432")
    DB_NAME = os.getenv("DB_NAME", "supermarket")
    DB_USER = os.getenv("DB_USER", "supermarket")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "supermarket")

    SQLALCHEMY_DATABASE_URI = (
        f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
