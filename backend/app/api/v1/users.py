from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.schemas.user import UserOut
from app.schemas.response import APIResponse
from app.repositories.user_repo import UserRepository

router = APIRouter()

@router.get(
    "",
    response_model=APIResponse[List[UserOut]],
    status_code=status.HTTP_200_OK,
    summary="Get all registered users (Admin only)"
)
def get_users(
    skip: int = Query(0, ge=0, description="Offset for pagination"),
    limit: int = Query(100, ge=1, le=500, description="Limit for pagination"),
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    users = UserRepository.get_all(db, skip=skip, limit=limit)
    user_outs = [UserOut.model_validate(u) for u in users]
    return APIResponse(
        success=True,
        message="Users retrieved successfully",
        data=user_outs
    )
