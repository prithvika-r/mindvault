from loguru import logger
import sys

def setup_logging():
    logger.remove()
    logger.add(sys.stderr, level="INFO", enqueue=True, backtrace=True, diagnose=True)
    return logger
