#!/usr/bin/env python3
"""
Database initialization script
Creates database, runs migrations, and sets up initial data
"""

import asyncio
import os
import sys
from pathlib import Path
import asyncpg
from passlib.context import CryptContext
import secrets
from datetime import datetime, timedelta
import json

# Add backend directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Password context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Database configuration
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "postgres")
DB_NAME = os.getenv("DB_NAME", "habibi_dashboard")
SUPER_ADMIN_EMAIL = os.getenv("FIRST_SUPERUSER", "admin@habibi.com")
SUPER_ADMIN_PASSWORD = os.getenv("FIRST_SUPERUSER_PASSWORD", "Admin@123!")

async def create_database():
    """Create database if it doesn't exist"""
    try:
        # Connect to postgres database
        conn = await asyncpg.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database="postgres"
        )
        
        # Check if database exists
        exists = await conn.fetchval(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            DB_NAME
        )
        
        if not exists:
            # Create database
            await conn.execute(f'CREATE DATABASE "{DB_NAME}"')
            print(f"✅ Database '{DB_NAME}' created successfully")
        else:
            print(f"ℹ️ Database '{DB_NAME}' already exists")
        
        await conn.close()
        return True
    except Exception as e:
        print(f"❌ Error creating database: {e}")
        return False

async def run_schema():
    """Run the SQL schema file"""
    try:
        # Connect to the database
        conn = await asyncpg.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        
        # Read schema file
        schema_file = Path(__file__).parent / "schema.sql"
        with open(schema_file, "r") as f:
            schema_sql = f.read()
        
        # Execute schema
        await conn.execute(schema_sql)
        print("✅ Database schema created successfully")
        
        await conn.close()
        return True
    except Exception as e:
        print(f"❌ Error running schema: {e}")
        return False

async def update_super_admin_password():
    """Update super admin password with proper hash"""
    try:
        conn = await asyncpg.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        
        # Hash the password
        hashed_password = pwd_context.hash(SUPER_ADMIN_PASSWORD)
        
        # Update super admin password
        await conn.execute(
            """
            UPDATE users 
            SET hashed_password = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE email = $2
            """,
            hashed_password,
            SUPER_ADMIN_EMAIL
        )
        
        print(f"✅ Super admin password updated for {SUPER_ADMIN_EMAIL}")
        print(f"   Default password: {SUPER_ADMIN_PASSWORD}")
        print("   ⚠️ Please change this password after first login!")
        
        await conn.close()
        return True
    except Exception as e:
        print(f"❌ Error updating super admin password: {e}")
        return False

async def seed_sample_data():
    """Seed sample data for development"""
    try:
        conn = await asyncpg.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        
        # Get super admin ID
        admin_id = await conn.fetchval(
            "SELECT id FROM users WHERE email = $1",
            SUPER_ADMIN_EMAIL
        )
        
        # Create sample users
        sample_users = [
            {
                "email": "owner@example.com",
                "password": "Owner@123!",
                "first_name": "John",
                "last_name": "Owner",
                "role": "property_owner"
            },
            {
                "email": "manager@example.com",
                "password": "Manager@123!",
                "first_name": "Jane",
                "last_name": "Manager",
                "role": "property_manager"
            },
            {
                "email": "investor@example.com",
                "password": "Investor@123!",
                "first_name": "Bob",
                "last_name": "Investor",
                "role": "investor"
            },
            {
                "email": "tenant@example.com",
                "password": "Tenant@123!",
                "first_name": "Alice",
                "last_name": "Tenant",
                "role": "tenant"
            }
        ]
        
        user_ids = {}
        for user_data in sample_users:
            # Check if user exists
            exists = await conn.fetchval(
                "SELECT 1 FROM users WHERE email = $1",
                user_data["email"]
            )
            
            if not exists:
                # Create user
                user_id = await conn.fetchval(
                    """
                    INSERT INTO users (
                        email, hashed_password, first_name, last_name,
                        is_active, is_verified
                    ) VALUES ($1, $2, $3, $4, true, true)
                    RETURNING id
                    """,
                    user_data["email"],
                    pwd_context.hash(user_data["password"]),
                    user_data["first_name"],
                    user_data["last_name"]
                )
                
                # Assign role
                role_id = await conn.fetchval(
                    "SELECT id FROM roles WHERE name = $1",
                    user_data["role"]
                )
                
                await conn.execute(
                    """
                    INSERT INTO user_roles (user_id, role_id, assigned_by)
                    VALUES ($1, $2, $3)
                    """,
                    user_id,
                    role_id,
                    admin_id
                )
                
                user_ids[user_data["role"]] = user_id
                print(f"✅ Created user: {user_data['email']}")
        
        # Create sample properties if owner was created
        if "property_owner" in user_ids:
            owner_id = user_ids["property_owner"]
            
            sample_properties = [
                {
                    "title": "Luxury Downtown Apartment",
                    "description": "Modern 2-bedroom apartment in the heart of downtown with stunning city views",
                    "property_type": "apartment",
                    "status": "active",
                    "address_line1": "123 Main Street",
                    "city": "New York",
                    "state_province": "NY",
                    "postal_code": "10001",
                    "country": "USA",
                    "size_sqft": 1200,
                    "bedrooms": 2,
                    "bathrooms": 2,
                    "price": 500000,
                    "rental_price": 3500
                },
                {
                    "title": "Beachfront Villa",
                    "description": "Stunning 4-bedroom villa with direct beach access and private pool",
                    "property_type": "villa",
                    "status": "active",
                    "address_line1": "456 Ocean Drive",
                    "city": "Miami",
                    "state_province": "FL",
                    "postal_code": "33139",
                    "country": "USA",
                    "size_sqft": 3500,
                    "bedrooms": 4,
                    "bathrooms": 3.5,
                    "price": 1200000,
                    "rental_price": 8000
                },
                {
                    "title": "Cozy Mountain Cabin",
                    "description": "Rustic 3-bedroom cabin perfect for a mountain retreat",
                    "property_type": "villa",
                    "status": "active",
                    "address_line1": "789 Pine Road",
                    "city": "Aspen",
                    "state_province": "CO",
                    "postal_code": "81611",
                    "country": "USA",
                    "size_sqft": 1800,
                    "bedrooms": 3,
                    "bathrooms": 2,
                    "price": 750000,
                    "rental_price": 5000
                }
            ]
            
            for prop in sample_properties:
                # Check if property exists
                exists = await conn.fetchval(
                    "SELECT 1 FROM properties WHERE title = $1",
                    prop["title"]
                )
                
                if not exists:
                    property_id = await conn.fetchval(
                        """
                        INSERT INTO properties (
                            owner_id, title, description, property_type, status,
                            address_line1, city, state_province, postal_code, country,
                            size_sqft, bedrooms, bathrooms, price, rental_price,
                            is_available, property_features, nearby_amenities
                        ) VALUES (
                            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
                            $11, $12, $13, $14, $15, true, $16, $17
                        )
                        RETURNING id
                        """,
                        owner_id,
                        prop["title"],
                        prop["description"],
                        prop["property_type"],
                        prop["status"],
                        prop["address_line1"],
                        prop["city"],
                        prop["state_province"],
                        prop["postal_code"],
                        prop["country"],
                        prop["size_sqft"],
                        prop["bedrooms"],
                        prop["bathrooms"],
                        prop["price"],
                        prop["rental_price"],
                        json.dumps(["WiFi", "Parking", "Air Conditioning", "Kitchen"]),
                        json.dumps(["Shopping Mall", "Restaurant", "Park", "School"])
                    )
                    
                    # Add property amenities
                    amenities = [
                        ("kitchen", "Fully Equipped Kitchen", "Modern kitchen with all appliances"),
                        ("entertainment", "Smart TV", "55-inch 4K Smart TV with streaming services"),
                        ("security", "Security System", "24/7 security monitoring"),
                        ("outdoor", "Balcony/Patio", "Private outdoor space with furniture")
                    ]
                    
                    for category, name, description in amenities:
                        await conn.execute(
                            """
                            INSERT INTO property_amenities (
                                property_id, category, name, description
                            ) VALUES ($1, $2, $3, $4)
                            """,
                            property_id,
                            category,
                            name,
                            description
                        )
                    
                    print(f"✅ Created property: {prop['title']}")
        
        await conn.close()
        print("✅ Sample data seeded successfully")
        return True
    except Exception as e:
        print(f"❌ Error seeding data: {e}")
        return False

async def main():
    """Main initialization function"""
    print("🚀 Starting database initialization...")
    
    # Create database
    if not await create_database():
        print("❌ Failed to create database")
        return False
    
    # Run schema
    if not await run_schema():
        print("❌ Failed to run schema")
        return False
    
    # Update super admin password
    if not await update_super_admin_password():
        print("❌ Failed to update super admin password")
        return False
    
    # Seed sample data (optional)
    if os.getenv("SEED_DATA", "true").lower() == "true":
        await seed_sample_data()
    
    print("✅ Database initialization completed successfully!")
    print("\n📝 Summary:")
    print(f"   Database: {DB_NAME}")
    print(f"   Host: {DB_HOST}:{DB_PORT}")
    print(f"   Super Admin: {SUPER_ADMIN_EMAIL}")
    print(f"   Password: {SUPER_ADMIN_PASSWORD}")
    print("\n⚠️ Remember to change the default password!")
    
    return True

if __name__ == "__main__":
    asyncio.run(main())