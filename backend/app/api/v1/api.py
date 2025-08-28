from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, properties, owners, bookings, settings as settings_ep

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(properties.router, prefix="/properties", tags=["properties"])
api_router.include_router(owners.router, prefix="/owners", tags=["owners"])
api_router.include_router(bookings.router, prefix="/bookings", tags=["bookings"])
api_router.include_router(settings_ep.router, prefix="/settings", tags=["settings"])