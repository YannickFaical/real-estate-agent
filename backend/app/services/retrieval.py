from sqlalchemy import text
from sqlalchemy.orm import Session
from app.services.embeddings import get_embedding_model


def search_contract_chunks(db: Session, query: str, limit: int = 5) -> list[str]:
    embedding_model = get_embedding_model()
    query_vector = embedding_model.embed_query(query)

    sql = text(
        """
        SELECT chunk_text
        FROM document_chunks
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_vector AS vector)
        LIMIT :limit
        """
    )
    rows = db.execute(sql, {"query_vector": query_vector, "limit": limit}).fetchall()
    return [row[0] for row in rows]
