from langchain.tools import StructuredTool
from pydantic import BaseModel, Field


class IncidentInput(BaseModel):
    apartment_code: str = Field(..., description="Apartment code like B202")


_FAKE_INCIDENTS = {
    "B202": [
        {"title": "Fuite d'eau", "priority": "high"},
        {"title": "Porte balcon bloquée", "priority": "medium"},
    ],
    "A102": [
        {"title": "Climatisation en panne", "priority": "medium"},
    ],
}


def build_api_tools() -> list[StructuredTool]:
    def get_open_incidents(apartment_code: str) -> str:
        incidents = _FAKE_INCIDENTS.get(apartment_code.upper(), [])
        if not incidents:
            return f"Aucun incident ouvert pour {apartment_code}."
        return "\n".join(
            f"- {item['title']} | priorité: {item['priority']}" for item in incidents
        )

    return [
        StructuredTool.from_function(
            func=get_open_incidents,
            name="get_open_incidents",
            description="Retourne les incidents ouverts pour un appartement.",
            args_schema=IncidentInput,
        )
    ]
