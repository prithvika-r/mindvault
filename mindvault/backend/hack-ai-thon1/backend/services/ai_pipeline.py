import aiohttp
from loguru import logger
from ..config import settings

async def trigger_skills_extraction(record_id: int, file_path: str):
    payload = {
        "file_path": file_path,
        "callback_url": f"{settings.BACKEND_PUBLIC_BASE_URL}/callbacks/ai",
        "correlation_id": record_id,
    }
    async with aiohttp.ClientSession() as session:
        try:
            async with session.post(settings.MEMBER3_SKILLS_URL, json=payload, timeout=120) as resp:
                text = await resp.text()
                logger.info(f"Skills extraction trigger response: {resp.status} {text}")
                return resp.status < 400
        except Exception as e:
            logger.exception(e)
            return False

async def trigger_scoring(record_id: int, extracted_skills):
    payload = {
        "extracted_skills": extracted_skills,
        "callback_url": f"{settings.BACKEND_PUBLIC_BASE_URL}/callbacks/ai",
        "correlation_id": record_id,
    }
    async with aiohttp.ClientSession() as session:
        try:
            async with session.post(settings.MEMBER4_SCORE_URL, json=payload, timeout=120) as resp:
                text = await resp.text()
                logger.info(f"Scoring trigger response: {resp.status} {text}")
                return resp.status < 400
        except Exception as e:
            logger.exception(e)
            return False
