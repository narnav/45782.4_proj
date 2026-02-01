import logging
import os

from dotenv import load_dotenv

from app import app

load_dotenv()

log_level = os.getenv("LOG_LEVEL", "INFO").upper()
logging.basicConfig(
    level=log_level,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=3036)
