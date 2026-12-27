from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from contextlib import asynccontextmanager
from pathlib import Path
import joblib
from api.schemas import CustomerInput

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "final_pipeline.pkl"
THRESHOLD_PATH = BASE_DIR / "models" / "threshold.pkl"

@asynccontextmanager
async def lifespan(app:FastAPI):

    with open(MODEL_PATH, "rb") as file:
        app.state.model = joblib.load(file)
    with open(THRESHOLD_PATH, "rb") as file:
        app.state.threshold = joblib.load(file)
    yield

app = FastAPI(lifespan=lifespan)

@app.get("/")
def home():
    return {"message": "Bank Marketing API is running"}

app.add_middleware(CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/predict")
def predict(customer: CustomerInput):
    try:
        model = app.state.model
        threshold = app.state.threshold

        data = pd.DataFrame([customer.model_dump()])

        probability = float(model.predict_proba(data)[0,1])

        prediction = int(probability >= threshold)

        return {
            "probability": probability,
            "prediction": prediction,
            "threshold": threshold,
            "result": "Likely to subscribe" if prediction == 1 else "Unlikely to subscribe"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))




DATA_PATH = BASE_DIR / "data" / "raw" / "bank-full.csv"
df = pd.read_csv(DATA_PATH, sep=";")

@app.get("/dataset")
def get_data(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
):

    total_records = len(df)

    start = (page-1) * page_size
    end = start + page_size

    records = df.iloc[start:end]

    return {
        "total_records": total_records,
        "total_pages": (total_records + page_size - 1) // page_size,
        "page": page,
        "page_size": page_size,
        "columns": df.columns.tolist(),
        "data": records.to_dict(orient="records"),
    }