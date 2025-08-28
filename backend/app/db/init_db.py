import asyncio
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app import crud, schemas
from app.core.config import settings
from app.db.session import get_db
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def init_db() -> None:
    """Initialize database with default data."""
    async for db in get_db():
        await create_first_superuser(db)
        break


async def create_first_superuser(db: AsyncSession) -> None:
    """Create the first superuser if it doesn't exist."""
    try:
        # Check if superuser already exists
        result = await db.execute(
            select(User).where(User.email == settings.FIRST_SUPERUSER)
        )
        user = result.scalar_one_or_none()
        
        if user:
            logger.info(f"Superuser {settings.FIRST_SUPERUSER} already exists")
            return
        
        # Create superuser
        user_in = schemas.UserCreate(
            email=settings.FIRST_SUPERUSER,
            password=settings.FIRST_SUPERUSER_PASSWORD,
            first_name="Super",
            last_name="Admin",
            is_active=True,
            is_superuser=True
        )
        
        user = await crud.user.create_superuser(db, obj_in=user_in)
        logger.info(f"Created superuser {user.email} with ID {user.id}")
        
    except Exception as e:
        logger.error(f"Error creating superuser: {e}")
        raise


async def create_sample_data(db: AsyncSession) -> None:
    """Create sample data for development/testing."""
    try:
        # Create sample users
        sample_users = [
            {
                "email": "owner1@example.com",
                "password": "password123",
                "first_name": "John",
                "last_name": "Doe",
                "phone_number": "+1234567890",
                "is_active": True,
                "is_superuser": False
            },
            {
                "email": "owner2@example.com", 
                "password": "password123",
                "first_name": "Jane",
                "last_name": "Smith",
                "phone_number": "+1234567891",
                "is_active": True,
                "is_superuser": False
            },
            {
                "email": "guest1@example.com",
                "password": "password123", 
                "first_name": "Mike",
                "last_name": "Johnson",
                "phone_number": "+1234567892",
                "is_active": True,
                "is_superuser": False
            }
        ]
        
        created_users = []
        for user_data in sample_users:
            # Check if user already exists
            existing = await crud.user.get_by_email(db, email=user_data["email"])
            if not existing:
                user_in = schemas.UserCreate(**user_data)
                user = await crud.user.create(db, obj_in=user_in)
                created_users.append(user)
                logger.info(f"Created sample user: {user.email}")
        
        if not created_users:
            logger.info("Sample users already exist")
            return
            
        # Create sample properties
        sample_properties = [
            {
                "name": "Luxury Beach Villa",
                "description": "Beautiful beachfront villa with stunning ocean views",
                "address": "123 Ocean Drive",
                "city": "Miami",
                "state": "Florida", 
                "country": "USA",
                "zip_code": "33139",
                "property_type": "Villa",
                "bedrooms": 4,
                "bathrooms": 3,
                "max_guests": 8,
                "size_sqft": 2500.0,
                "amenities": ["Pool", "Beach Access", "WiFi", "Air Conditioning", "Kitchen"],
                "base_price": 350.0,
                "cleaning_fee": 100.0,
                "security_deposit": 500.0,
                "min_nights": 3,
                "max_nights": 14,
                "is_active": True,
                "is_featured": True
            },
            {
                "name": "Downtown Apartment",
                "description": "Modern apartment in the heart of the city",
                "address": "456 Main Street",
                "city": "New York",
                "state": "New York",
                "country": "USA", 
                "zip_code": "10001",
                "property_type": "Apartment",
                "bedrooms": 2,
                "bathrooms": 2,
                "max_guests": 4,
                "size_sqft": 1200.0,
                "amenities": ["WiFi", "Gym Access", "Parking", "Air Conditioning"],
                "base_price": 200.0,
                "cleaning_fee": 75.0,
                "security_deposit": 300.0,
                "min_nights": 1,
                "max_nights": 30,
                "is_active": True,
                "is_featured": False
            },
            {
                "name": "Mountain Cabin Retreat",
                "description": "Cozy cabin surrounded by nature",
                "address": "789 Mountain View Road", 
                "city": "Aspen",
                "state": "Colorado",
                "country": "USA",
                "zip_code": "81611",
                "property_type": "Cabin",
                "bedrooms": 3,
                "bathrooms": 2,
                "max_guests": 6,
                "size_sqft": 1800.0,
                "amenities": ["Fireplace", "Hot Tub", "WiFi", "Kitchen", "Hiking Trails"],
                "base_price": 275.0,
                "cleaning_fee": 85.0,
                "security_deposit": 400.0,
                "min_nights": 2,
                "max_nights": 21,
                "is_active": True,
                "is_featured": True
            }
        ]
        
        # Assign properties to the first two users (owners)
        for i, property_data in enumerate(sample_properties):
            if i < len(created_users) and i < 2:  # Only first 2 users as owners
                owner = created_users[i] 
                property_in = schemas.PropertyCreate(**property_data)
                property_obj = await crud.property.create_with_owner(
                    db, obj_in=property_in, owner_id=owner.id
                )
                logger.info(f"Created sample property: {property_obj.name}")
                
                # Create owner profile
                owner_data = {
                    "company_name": f"{owner.first_name}'s Property Management",
                    "primary_address": property_data["address"],
                    "city": property_data["city"],
                    "state": property_data["state"],
                    "country": property_data["country"],
                    "zip_code": property_data["zip_code"],
                    "preferred_communication": "email",
                    "payment_schedule": "monthly",
                    "commission_rate": 15.0,
                    "is_active": True,
                    "has_signed_agreement": True,
                    "agreement_date": "2024-01-01"
                }
                
                try:
                    owner_in = schemas.OwnerCreate(**owner_data)
                    owner_profile = await crud.owner.create_from_user(
                        db, user_id=owner.id, obj_in=owner_in
                    )
                    logger.info(f"Created owner profile for: {owner.email}")
                except ValueError:
                    # Owner profile already exists
                    logger.info(f"Owner profile already exists for: {owner.email}")
        
        logger.info("Sample data creation completed")
        
    except Exception as e:
        logger.error(f"Error creating sample data: {e}")
        raise


async def reset_database(db: AsyncSession) -> None:
    """Reset database by clearing all data and recreating initial data."""
    try:
        logger.warning("Resetting database - this will delete all data!")
        
        # In production, you might want to backup data first
        # For development, we'll just recreate the superuser and sample data
        
        await create_first_superuser(db)
        await create_sample_data(db)
        
        logger.info("Database reset completed")
        
    except Exception as e:
        logger.error(f"Error resetting database: {e}")
        raise


def main() -> None:
    """Main function to initialize database."""
    asyncio.run(init_db())


if __name__ == "__main__":
    main()