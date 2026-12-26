from datetime import date
from pathlib import Path
from app.config import settings
from app.models import MessageRole
from app.services import llm
from app.services.memory import memory_service

# The knowledge base is small, so the model gets all of it on every request
CONTEXT = "\n\n".join(f.read_text(encoding="utf-8").strip()
                      for f in sorted(Path(settings.KNOWLEDGE_DIR).glob("*.md")))

def study_status(today=None):
    # same rule as the site: rolls over on 1 June, graduates May 2028
    d = today or date.today()
    n = d.year - 2024 + (d.month >= 6)
    return "a graduate" if n > 4 else f"a {['first', 'second', 'third', 'fourth'][n - 1]}-year student"


class RAGService:
    async def query(self, user_message, session_id):
        history = memory_service.get_history_as_dicts(session_id)[-6:]
        answer = await llm.generate(user_message, f"Arnav is currently {study_status()}.\n\n{CONTEXT}", history)
        memory_service.add_message(session_id, MessageRole.USER, user_message)
        memory_service.add_message(session_id, MessageRole.ASSISTANT, answer[:1200])
        memory_service.cleanup_old_sessions()
        return {"response": {"type": "text", "content": answer}, "session_id": session_id, "sources": []}

rag_service = RAGService()
