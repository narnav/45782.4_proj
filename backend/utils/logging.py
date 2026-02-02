import logging
import os
from logging.handlers import RotatingFileHandler
 
def setup_logging(log_file: str):
    os.makedirs(os.path.dirname(log_file), exist_ok=True)
 
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
 
    # Console handler
    ch = logging.StreamHandler()
    ch.setLevel(logging.INFO)
    ch_formatter = logging.Formatter('[%(asctime)s] %(levelname)s in %(module)s: %(message)s')
    ch.setFormatter(ch_formatter)
 
    # File handler
    fh = RotatingFileHandler(log_file, maxBytes=5_000_000, backupCount=3)
    fh.setLevel(logging.INFO)
    fh_formatter = logging.Formatter('%(asctime)s %(levelname)s %(name)s %(message)s')
    fh.setFormatter(fh_formatter)
 
    logger.addHandler(ch)
    logger.addHandler(fh)
