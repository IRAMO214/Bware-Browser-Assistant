from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.audit import router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from any origin (including Chrome Extensions)
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

app.include_router(router)

@app.get("/")
def read_root():
    return {"message": "Bware API is running!"}