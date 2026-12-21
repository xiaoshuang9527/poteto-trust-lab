from typing import Literal, TypedDict

from fastapi import FastAPI

app = FastAPI()


class HealthResponse(TypedDict):
    status: Literal["ok"]


@app.get("/health")
def health() -> HealthResponse:
    return {"status": "ok"}
