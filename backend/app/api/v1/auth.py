from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.auth import LoginRequest, RegisterRequest, Token, TokenRefreshRequest
from app.schemas.user import UserCreate, UserOut
from app.schemas.response import APIResponse
from app.services.auth_service import AuthService

router = APIRouter()

@router.post(
    "/register",
    response_model=APIResponse[UserOut],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user"
)
def register_user(
    user_in: RegisterRequest,
    db: Session = Depends(get_db)
):
    # Convert RegisterRequest to UserCreate schema
    user_create = UserCreate(
        email=user_in.email,
        password=user_in.password,
        full_name=user_in.full_name,
        role=user_in.role or "user"
    )
    user = AuthService.register(db, user_create)
    return APIResponse(
        success=True,
        message="User registered successfully",
        data=UserOut.model_validate(user)
    )

@router.post(
    "/login",
    response_model=APIResponse[Token],
    status_code=status.HTTP_200_OK,
    summary="User Login"
)
def login_user(
    credentials: LoginRequest,
    db: Session = Depends(get_db)
):
    token = AuthService.login(db, credentials)
    return APIResponse(
        success=True,
        message="Login successful",
        data=token
    )

@router.post(
    "/refresh",
    response_model=APIResponse[Token],
    status_code=status.HTTP_200_OK,
    summary="Refresh JWT access token"
)
def refresh_token(
    refresh_in: TokenRefreshRequest,
    db: Session = Depends(get_db)
):
    new_token = AuthService.refresh_token(db, refresh_in.refresh_token)
    return APIResponse(
        success=True,
        message="Token refreshed successfully",
        data=new_token
    )
