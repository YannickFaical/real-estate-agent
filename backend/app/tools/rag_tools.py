from sqlalchemy.orm import Session
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field
from app.services.retrieval import search_contract_chunks


class ContractQuestionInput(BaseModel):
    question: str = Field(..., description="Question about contracts or clauses")


def build_rag_tools(db: Session) -> list[StructuredTool]:
    def search_contract_knowledge(question: str) -> str:
        chunks = search_contract_chunks(db, question, limit=5)
        if not chunks:
            return "Aucun passage pertinent trouvé dans les contrats."
        return "\n\n---\n\n".join(chunks)

    return [
        StructuredTool.from_function(
            func=search_contract_knowledge,
            name="search_contract_knowledge",
            description="Recherche des passages pertinents dans les contrats indexés pour répondre à une question documentaire.",
            args_schema=ContractQuestionInput,
        )
    ]
