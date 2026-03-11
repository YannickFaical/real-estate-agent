from pydantic import BaseModel, Field


class ApartmentCreate(BaseModel):
    code: str
    building: str
    rooms: int = Field(ge=1)
    rent: float = Field(gt=0)
    status: str
    tenant_name: str | None = None


class ApartmentRead(ApartmentCreate):
    id: int
    model_config = {"from_attributes": True}


class ContractCreate(BaseModel):
    apartment_id: int
    tenant_name: str
    landlord_name: str
    monthly_rent: float
    start_date: str
    end_date: str


class ContractRead(ContractCreate):
    id: int
    pdf_filename: str | None = None
    raw_text: str | None = None
    model_config = {"from_attributes": True}


class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"


class ChatResponse(BaseModel):
    answer: str
