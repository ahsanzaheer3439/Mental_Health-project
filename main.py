import joblib
from fastapi import FastAPI
from schema import PredictionRequest,PredictionResponse
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware

model = joblib.load(
    r"C:\Code\data science\project\Mental_health\Random_forest_pipeline.joblib"
)


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

valid_countries = [
    "India",
    "Usa",
    "Canada",
    "Australia",
    "Uk",
    "Germany",
    "Mexico",
    "Turkey",
]


@app.post("/predict",response_model=PredictionResponse)
def predict(data: PredictionRequest):
    country = data.Country if data.Country in valid_countries else "Other"

    df = pd.DataFrame([{
        "Gender": data.Gender,
        "Country": country,
        "Academic_Level": data.Academic_Level,
        "Most_Used_Platform": data.Most_Used_Platform,
        "Purpose_Of_Use": data.Purpose_Of_Use,
        "Avg_Daily_Usage_Hours": data.Avg_Daily_Usage_Hours,
        "Daily_Unlocks": data.Daily_Unlocks,
        "Study_Hours": data.Study_Hours,
        "Physical_Activity_Hours": data.Physical_Activity_Hours,
        "Sleep_Hours_Per_Night": data.Sleep_Hours_Per_Night,
        "Stress_Level": data.Stress_Level,
    }])

    prediction = model.predict(df)[0]

    return PredictionResponse(
    Mental_Health_Score=round(float(prediction), 2)
)