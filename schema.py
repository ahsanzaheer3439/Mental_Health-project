from typing import Literal
from pydantic import BaseModel, Field, field_validator


class PredictionRequest(BaseModel):
    Gender: Literal["Male", "Female", "Other"] = Field(..., examples=["Male"])
    Country: str = Field(..., min_length=2, max_length=60, examples=["Pakistan"])
    Academic_Level: Literal["High School", "Undergraduate", "Graduate"] = Field(..., examples=["Undergraduate"])
    Most_Used_Platform: str = Field(..., min_length=2, max_length=40, examples=["YouTube"])
    Purpose_Of_Use: str = Field(..., min_length=2, max_length=50, examples=["Entertainment"])

    Avg_Daily_Usage_Hours: float = Field(..., ge=0.0, le=24.0, examples=[4.5])
    Daily_Unlocks: int = Field(..., ge=0, le=1000, examples=[65])
    Study_Hours: float = Field(..., ge=0.0, le=24.0, examples=[3.0])
    Physical_Activity_Hours: float = Field(..., ge=0.0, le=24.0, examples=[1.0])
    Sleep_Hours_Per_Night: float = Field(..., ge=0.0, le=24.0, examples=[7.0])
    Stress_Level: Literal["Low", "Medium", "High","Very High"] = Field(..., examples=["Medium"])

    @field_validator("Country", "Most_Used_Platform", "Purpose_Of_Use")
    @classmethod
    def strip_whitespace(cls, value: str) -> str:
        return value.strip()


class PredictionResponse(BaseModel):
    Mental_Health_Score: float = Field(..., description="Predicted score")