import pytest
from app.core.auth import hash_password, verify_password, create_access_token, decode_access_token
from app.core.security import rate_limiter


def test_password_hashing_and_verification():
    raw_password = "SecureProsumerPass123!"
    hashed = hash_password(raw_password)

    assert hashed != raw_password
    assert len(hashed) == 64  # SHA-256 hex length
    assert verify_password(raw_password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_token_lifecycle():
    payload = {"sub": "prosumer_sharma", "role": "prosumer", "associated_node_id": "node_1"}
    token = create_access_token(payload)

    assert isinstance(token, str)
    decoded = decode_access_token(token)
    assert decoded is not None
    assert decoded["sub"] == "prosumer_sharma"
    assert decoded["role"] == "prosumer"
    assert decoded["associated_node_id"] == "node_1"


def test_rate_limiter_throttling():
    test_ip = "192.168.1.100"
    
    # Send 5 requests with limit of 3
    for _ in range(3):
        allowed, _ = rate_limiter.is_allowed(test_ip, max_requests=3, window_seconds=60)
        assert allowed is True

    # 4th request must be rejected
    allowed, retry_after = rate_limiter.is_allowed(test_ip, max_requests=3, window_seconds=60)
    assert allowed is False
    assert retry_after > 0
