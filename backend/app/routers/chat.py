from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from langchain_core.messages import HumanMessage
from app.db import get_db
from app.schemas import ChatRequest, ChatResponse
from app.tools.sql_tools import build_sql_tools
from app.tools.rag_tools import build_rag_tools
from app.tools.api_tools import build_api_tools
from app.agents.graph import build_agent_graph

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db)):
    tools = build_sql_tools(db) + build_rag_tools(db) + build_api_tools()
    print(f"Tools disponibles: {[tool.name for tool in tools]}")
    graph = build_agent_graph(tools)
    result = graph.invoke({"messages": [HumanMessage(content=payload.message)]})
    
    print(f"Messages retournés: {len(result['messages'])}")
    for i, msg in enumerate(result['messages']):
        print(f"Message {i}: {type(msg).__name__} - {getattr(msg, 'content', str(msg))[:100]}...")

    answer = "Je n'ai pas pu produire de réponse."
    for message in reversed(result["messages"]):
        if getattr(message, "type", "") == "ai" and message.content:
            answer = message.content
            break

    return ChatResponse(answer=answer)
