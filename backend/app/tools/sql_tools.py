from sqlalchemy.orm import Session
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field
from app.models import Apartment, Contract


class ApartmentByCodeInput(BaseModel):
    apartment_code: str = Field(..., description="Apartment code like A101")


class SearchApartmentInput(BaseModel):
    max_rent: float = Field(..., description="Maximum monthly rent")
    rooms: int = Field(..., description="Exact number of rooms")


class TenantInput(BaseModel):
    tenant_name: str = Field(..., description="Tenant full name")


def build_sql_tools(db: Session) -> list[StructuredTool]:
    def list_available_apartments() -> str:
        apartments = (
            db.query(Apartment)
            .filter(Apartment.status == "available")
            .order_by(Apartment.rent.asc())
            .all()
        )
        if not apartments:
            return "Aucun appartement disponible."
        return "\n".join(
            f"{a.code} | bâtiment: {a.building} | pièces: {a.rooms} | loyer: {a.rent} MAD"
            for a in apartments
        )

    def get_apartment_details(apartment_code: str) -> str:
        apartment = db.query(Apartment).filter(Apartment.code == apartment_code).first()
        if not apartment:
            return f"Aucun appartement trouvé avec le code {apartment_code}."
        return (
            f"Appartement {apartment.code}\n"
            f"Bâtiment: {apartment.building}\n"
            f"Pièces: {apartment.rooms}\n"
            f"Loyer: {apartment.rent} MAD\n"
            f"Statut: {apartment.status}\n"
            f"Locataire: {apartment.tenant_name or 'Aucun'}"
        )

    def search_apartments(max_rent: float, rooms: int) -> str:
        apartments = (
            db.query(Apartment)
            .filter(Apartment.status == "available")
            .filter(Apartment.rent <= max_rent)
            .filter(Apartment.rooms == rooms)
            .order_by(Apartment.rent.asc())
            .all()
        )
        if not apartments:
            return "Aucun appartement disponible ne correspond à ces critères."
        return "\n".join(
            f"{a.code} | bâtiment: {a.building} | pièces: {a.rooms} | loyer: {a.rent} MAD"
            for a in apartments
        )

    def get_contract_by_tenant(tenant_name: str) -> str:
        contract = (
            db.query(Contract)
            .filter(Contract.tenant_name.ilike(f"%{tenant_name}%"))
            .first()
        )
        if not contract:
            return f"Aucun contrat trouvé pour {tenant_name}."
        apartment = contract.apartment
        return (
            f"Contrat #{contract.id}\n"
            f"Locataire: {contract.tenant_name}\n"
            f"Bailleur: {contract.landlord_name}\n"
            f"Appartement: {apartment.code if apartment else 'N/A'}\n"
            f"Loyer mensuel: {contract.monthly_rent} MAD\n"
            f"Début: {contract.start_date}\n"
            f"Fin: {contract.end_date}"
        )

    return [
        StructuredTool.from_function(
            func=list_available_apartments,
            name="list_available_apartments",
            description="Liste tous les appartements disponibles.",
        ),
        StructuredTool.from_function(
            func=get_apartment_details,
            name="get_apartment_details",
            description="Retourne les détails d'un appartement à partir de son code.",
            args_schema=ApartmentByCodeInput,
        ),
        StructuredTool.from_function(
            func=search_apartments,
            name="search_apartments",
            description="Recherche les appartements disponibles selon un loyer max et un nombre de pièces.",
            args_schema=SearchApartmentInput,
        ),
        StructuredTool.from_function(
            func=get_contract_by_tenant,
            name="get_contract_by_tenant",
            description="Retourne les informations d'un contrat à partir du nom du locataire.",
            args_schema=TenantInput,
        ),
    ]
