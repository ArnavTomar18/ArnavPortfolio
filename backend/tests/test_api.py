from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services import llm, rag

client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "healthy"


def test_context_has_all_knowledge():
    for fact in ("AWS Certified", "Oracle", "FocusPlus", "CGPA of 9.4"):
        assert fact in rag.CONTEXT


def test_rate_limit_ignores_forwarded_for(monkeypatch):
    async def fake(*_):
        return "ok"

    monkeypatch.setattr(llm, "generate", fake)
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test")
    codes = [
        client.post("/chat", json={"message": "hi", "session_id": "t"},
                    headers={"cf-connecting-ip": "5.5.5.5", "x-forwarded-for": f"1.1.1.{i}"}).status_code
        for i in range(21)
    ]
    assert codes == [200] * 20 + [429]


def test_study_year_rolls_over():
    from datetime import date
    assert rag.study_status(date(2027, 5, 31)) == "a third-year student"
    assert rag.study_status(date(2027, 6, 1)) == "a fourth-year student"
    assert rag.study_status(date(2028, 6, 1)) == "a graduate"
