from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Apartment
from app.schemas import ApartmentCreate, ApartmentRead

router = APIRouter(prefix="/apartments", tags=["apartments"])


@router.get("/", response_model=list[ApartmentRead])
def list_apartments(db: Session = Depends(get_db)):
    return db.query(Apartment).order_by(Apartment.code.asc()).all()


@router.post("/", response_model=ApartmentRead)
def create_apartment(payload: ApartmentCreate, db: Session = Depends(get_db)):
    exists = db.query(Apartment).filter(Apartment.code == payload.code).first()
    if exists:
        raise HTTPException(status_code=400, detail="Apartment code already exists")
    apartment = Apartment(**payload.model_dump())
    db.add(apartment)
    db.commit()
    db.refresh(apartment)
    return apartment
