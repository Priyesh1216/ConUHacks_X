from fastapi import FastAPI

app = FastAPI(
    title="My API",
    description="API description")

@app.get("/")
def read_root():
    return {"message": "Hello World"}