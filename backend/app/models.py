from sqlalchemy import String, Integer, Numeric, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from pgvector.sqlalchemy import Vector
from app.db import Base


class Apartment(Base):
    __tablename__ = "apartments"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    building: Mapped[str] = mapped_column(String(100), index=True)
    rooms: Mapped[int] = mapped_column(Integer)
    rent: Mapped[float] = mapped_column(Numeric(10, 2))
    status: Mapped[str] = mapped_column(String(30), index=True)
    tenant_name: Mapped[str | None] = mapped_column(String(100), nullable=True)

    contracts: Mapped[list["Contract"]] = relationship(back_populates="apartment")


class Contract(Base):
    __tablename__ = "contracts"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    apartment_id: Mapped[int] = mapped_column(ForeignKey("apartments.id"))
    tenant_name: Mapped[str] = mapped_column(String(100), index=True)
    landlord_name: Mapped[str] = mapped_column(String(100))
    monthly_rent: Mapped[float] = mapped_column(Numeric(10, 2))
    start_date: Mapped[str] = mapped_column(String(20))
    end_date: Mapped[str] = mapped_column(String(20))
    pdf_filename: Mapped[str | None] = mapped_column(String(255), nullable=True)
    raw_text: Mapped[str | None] = mapped_column(Text, nullable=True)

    apartment: Mapped[Apartment] = relationship(back_populates="contracts")
    chunks: Mapped[list["DocumentChunk"]] = relationship(back_populates="contract")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    contract_id: Mapped[int] = mapped_column(ForeignKey("contracts.id"), index=True)
    chunk_index: Mapped[int] = mapped_column(Integer)
    chunk_text: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list[float] | None] = mapped_column(Vector(768), nullable=True)

    contract: Mapped[Contract] = relationship(back_populates="chunks")
