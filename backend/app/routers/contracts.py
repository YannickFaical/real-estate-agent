from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Contract, Apartment, DocumentChunk
from app.schemas import ContractRead
from app.services.pdf_ingestion import extract_text_from_pdf_bytes, simple_chunk_text
from app.services.embeddings import get_embedding_model

router = APIRouter(prefix="/contracts", tags=["contracts"])


@router.get("/", response_model=list[ContractRead])
def list_contracts(db: Session = Depends(get_db)):
    return db.query(Contract).order_by(Contract.id.desc()).all()


@router.post("/upload", response_model=ContractRead)
async def upload_contract(
    apartment_id: int = Form(...),
    tenant_name: str = Form(...),
    landlord_name: str = Form(...),
    monthly_rent: float = Form(...),
    start_date: str = Form(...),
    end_date: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    apartment = db.query(Apartment).filter(Apartment.id == apartment_id).first()
    if not apartment:
        raise HTTPException(status_code=404, detail="Apartment not found")

    content = await file.read()
    text = extract_text_from_pdf_bytes(content)

    contract = Contract(
        apartment_id=apartment_id,
        tenant_name=tenant_name,
        landlord_name=landlord_name,
        monthly_rent=monthly_rent,
        start_date=start_date,
        end_date=end_date,
        pdf_filename=file.filename,
        raw_text=text,
    )
    db.add(contract)
    db.commit()
    db.refresh(contract)

    chunks = simple_chunk_text(text)
    embedding_model = get_embedding_model()
    vectors = embedding_model.embed_documents(chunks) if chunks else []
    for idx, chunk in enumerate(chunks):
        db.add(
            DocumentChunk(
                contract_id=contract.id,
                chunk_index=idx,
                chunk_text=chunk,
                embedding=vectors[idx],
            )
        )
    db.commit()
    db.refresh(contract)
    return contract
