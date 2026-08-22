import time
import hmac
import hashlib
import jwt
from typing import Optional, Dict, Any
from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, validator
from app.core.config import settings

security = HTTPBearer(auto_error=False)


class UserAuthSchema(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_-]+$")
    password: str = Field(..., min_length=6, max_length=100)
    role: str = Field("prosumer", pattern=r"^(prosumer|operator|admin)$")
    associated_node_id: Optional[str] = Field(None, max_length=50)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str
    associated_node_id: Optional[str] = None


def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt_bytes = settings.HASH_SALT.encode('utf-8')
    key = hashlib.pbkdf2_hmac('sha256', pwd_bytes, salt_bytes, 100000)
    return key.hex()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    candidate_hash = hash_password(plain_password)
    return hmac.compare_digest(candidate_hash, hashed_password)


def create_access_token(data: Dict[str, Any]) -> str:
    to_encode = data.copy()
    expire = time.time() + settings.ACCESS_TOKEN_EXPIRE_SECONDS
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None


async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Security(security)) -> Optional[Dict[str, Any]]:
    if not credentials:
        return None
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return payload


def require_role(allowed_roles: list):
    async def role_checker(user: Optional[Dict[str, Any]] = Depends(get_current_user)):
        if not user:
            raise HTTPException(status_code=401, detail="Authentication required")
        if user.get("role") not in allowed_roles:
            raise HTTPException(status_code=403, detail="Insufficient privileges")
        return user
    return role_checker
