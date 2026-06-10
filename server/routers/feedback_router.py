"""
Feedback Router

Stateless feedback collection endpoint.
Feedback is logged to server console (stdout/uvicorn logger) for review.
No persistent database storage — compliant with stateless ITGC architecture.

Reference:
  - BRD Chapter 5: Continuous Improvement & User Feedback
"""

import logging
from datetime import datetime
from fastapi import APIRouter, Request
from pydantic import BaseModel, Field
from typing import Optional
from slowapi import Limiter
from slowapi.util import get_remote_address

logger = logging.getLogger("uvicorn.error")

router = APIRouter(
    prefix="/api/v1/feedback",
    tags=["Feedback"],
)

limiter = Limiter(key_func=get_remote_address)


# -------------------------------------------------------------------
# Request Schema
# -------------------------------------------------------------------
class FeedbackPayload(BaseModel):
    rating: int = Field(
        ...,
        ge=1,
        le=5,
        description="User satisfaction rating (1-5 scale, 5 = sangat puas)"
    )
    category: str = Field(
        ...,
        description="Feedback category: 'ui_ux', 'accuracy', 'feature_request', 'bug_report', 'other'"
    )
    message: str = Field(
        ...,
        min_length=5,
        max_length=2000,
        description="Free-text feedback message from user"
    )
    contact_email: Optional[str] = Field(
        None,
        description="Optional contact email for follow-up (not stored persistently)"
    )


# -------------------------------------------------------------------
# Endpoint
# -------------------------------------------------------------------
@router.post("/submit/")
@limiter.limit("10/hour")
async def submit_feedback(payload: FeedbackPayload, request: Request):
    """
    Menerima feedback pengguna dan mencatatnya ke server log.
    
    **Stateless**: Feedback tidak disimpan ke database permanen.
    Data hanya dicatat di log server (stdout) untuk ditinjau oleh tim pengembang.
    
    **Rate Limited**: Maksimal 10 feedback per jam per IP.
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    logger.info("=" * 60)
    logger.info(f"📝 [USER FEEDBACK] Received at {timestamp}")
    logger.info(f"   ⭐ Rating    : {payload.rating}/5")
    logger.info(f"   📂 Category  : {payload.category}")
    logger.info(f"   💬 Message   : {payload.message}")
    if payload.contact_email:
        logger.info(f"   📧 Contact   : {payload.contact_email}")
    logger.info("=" * 60)

    return {
        "status": "success",
        "message": "Terima kasih atas masukan Anda! Feedback telah dicatat oleh tim kami.",
        "timestamp": timestamp,
    }
