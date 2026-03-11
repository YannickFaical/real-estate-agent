from sqlalchemy.orm import Session
from app.models import Apartment, Contract


def seed_data(db: Session) -> None:
    if db.query(Apartment).count() > 0:
        return

    apartments = [
        Apartment(code="A101", building="Panorama", rooms=2, rent=2500, status="available", tenant_name=None),
        Apartment(code="A102", building="Panorama", rooms=3, rent=3200, status="occupied", tenant_name="M. Diallo"),
        Apartment(code="B201", building="Horizon", rooms=1, rent=1800, status="available", tenant_name=None),
        Apartment(code="B202", building="Horizon", rooms=2, rent=2700, status="occupied", tenant_name="Mme Coumare"),
    ]
    db.add_all(apartments)
    db.flush()

    contracts = [
        Contract(
            apartment_id=apartments[1].id,
            tenant_name="M. Diallo",
            landlord_name="Immo Panorama",
            monthly_rent=3200,
            start_date="2026-01-01",
            end_date="2026-12-31",
            pdf_filename=None,
            raw_text="Contrat de bail pour l'appartement A102. Durée 12 mois. Loyer mensuel 3200 MAD.",
        ),
        Contract(
            apartment_id=apartments[3].id,
            tenant_name="Mme Coumare",
            landlord_name="Horizon Gestion",
            monthly_rent=2700,
            start_date="2026-02-01",
            end_date="2027-01-31",
            pdf_filename=None,
            raw_text="Contrat de bail pour l'appartement B202. Résiliation avec préavis de 2 mois.",
        ),
    ]
    db.add_all(contracts)
    db.commit()
