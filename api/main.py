from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

app = FastAPI()

app.add_middleware(CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_PATH = "data/raw/bank-full.csv"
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