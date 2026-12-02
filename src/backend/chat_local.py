from fastapi import FastAPI

from routers.ia import router


app = FastAPI(title="API del chatbot de Anglo Electric")
app.include_router(router)