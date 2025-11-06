import aiohttp
from loguru import logger
from ..config import settings

async def trigger_verification(record_id: int, file_path: str):
    payload = {
        "file_path": file_path,
        "callback_url": f"{settings.BACKEND_PUBLIC_BASE_URL}/callbacks/verify",
        "correlation_id": record_id,
    }
    async with aiohttp.ClientSession() as session:
        try:
            async with session.post(settings.MEMBER2_VERIFY_URL, json=payload, timeout=60) as resp:
                text = await resp.text()
                logger.info(f"Verification trigger response: {resp.status} {text}")
                return resp.status < 400
        except Exception as e:
            logger.exception(e)
            return False
