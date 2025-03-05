"""
Channel Manager Service for integration with external booking platforms.
This service handles synchronization of properties, availability, and bookings
with external platforms like Airbnb, Booking.com, VRBO, etc.
"""
import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union

import httpx
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.property import Property
from app.models.booking import Booking, BookingStatus, PaymentStatus
from app.schemas.property import PropertyCreate, PropertyUpdate
from app.schemas.booking import BookingCreate, BookingUpdate
from app.crud.property import get as get_property
from app.crud.booking import get as get_booking
from app.crud.property import update as update_property

logger = logging.getLogger(__name__)

# Channel types
CHANNEL_AIRBNB = "airbnb"
CHANNEL_BOOKING = "booking"
CHANNEL_VRBO = "vrbo"
CHANNEL_EXPEDIA = "expedia"

# Mapping of our property fields to external platform fields
PROPERTY_FIELD_MAPPING = {
    CHANNEL_AIRBNB: {
        "name": "title",
        "description": "description",
        "bedrooms": "bedrooms",
        "bathrooms": "bathrooms",
        "max_guests": "person_capacity",
        "base_price": "base_price",
        "cleaning_fee": "cleaning_fee",
        "images": "photos",
    },
    CHANNEL_BOOKING: {
        "name": "name",
        "description": "description",
        "bedrooms": "number_of_rooms",
        "bathrooms": "number_of_bathrooms",
        "max_guests": "max_occupancy",
        "base_price": "rate",
        "cleaning_fee": "extra_fee",
        "images": "images",
    },
    # Add mappings for other channels
}


class ChannelManager:
    """
    Service for managing property listings across multiple booking channels/OTAs.
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
        # Configuration for different channels
        self.config = {
            CHANNEL_AIRBNB: {
                "api_key": settings.AIRBNB_API_KEY,
                "api_secret": settings.AIRBNB_API_SECRET,
                "base_url": settings.AIRBNB_API_URL,
            },
            CHANNEL_BOOKING: {
                "api_key": settings.BOOKING_API_KEY,
                "api_secret": settings.BOOKING_API_SECRET,
                "base_url": settings.BOOKING_API_URL,
            },
            # Add config for other channels
        }
        
    async def connect_channel(self, user_id: str, channel: str, credentials: Dict[str, Any]) -> Dict[str, Any]:
        """
        Connect a user account to an external channel (OAuth flow or API key registration)
        
        Args:
            user_id: The ID of the user connecting their account
            channel: The channel to connect (airbnb, booking, etc.)
            credentials: Channel-specific credentials
            
        Returns:
            Dict containing connection status and details
        """
        try:
            if channel == CHANNEL_AIRBNB:
                return await self._connect_airbnb(user_id, credentials)
            elif channel == CHANNEL_BOOKING:
                return await self._connect_booking(user_id, credentials)
            else:
                raise ValueError(f"Unsupported channel: {channel}")
        except Exception as e:
            logger.error(f"Error connecting to {channel}: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Failed to connect to {channel}: {str(e)}")
    
    async def _connect_airbnb(self, user_id: str, credentials: Dict[str, Any]) -> Dict[str, Any]:
        """Connect to Airbnb API"""
        # Mock implementation - in production, implement OAuth flow
        # and token exchange with Airbnb API
        await asyncio.sleep(1)  # Simulate API call
        return {
            "status": "connected",
            "channel": CHANNEL_AIRBNB,
            "user_id": user_id,
            "connected_at": datetime.utcnow().isoformat(),
            "account_name": credentials.get("email", ""),
            "properties_count": 0,
        }
    
    async def _connect_booking(self, user_id: str, credentials: Dict[str, Any]) -> Dict[str, Any]:
        """Connect to Booking.com API"""
        # Mock implementation - in production, implement Booking.com
        # API integration with proper authentication
        await asyncio.sleep(1)  # Simulate API call
        return {
            "status": "connected",
            "channel": CHANNEL_BOOKING,
            "user_id": user_id,
            "connected_at": datetime.utcnow().isoformat(),
            "account_name": credentials.get("hotel_id", ""),
            "properties_count": 0,
        }
    
    async def sync_property(self, property_id: str, channels: List[str] = None) -> Dict[str, Any]:
        """
        Sync a property to one or more external channels
        
        Args:
            property_id: The ID of the property to sync
            channels: List of channels to sync with, or None for all connected channels
            
        Returns:
            Dict with sync results for each channel
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # If no channels specified, get from property's external_ids
        if not channels and property_obj.external_ids:
            channels = list(property_obj.external_ids.keys())
        
        if not channels:
            return {"status": "error", "message": "No channels specified for sync"}
        
        results = {}
        for channel in channels:
            if channel == CHANNEL_AIRBNB:
                results[channel] = await self._sync_property_to_airbnb(property_obj)
            elif channel == CHANNEL_BOOKING:
                results[channel] = await self._sync_property_to_booking(property_obj)
            # Add other channel sync methods as needed
        
        # Update property's external_ids with any new IDs
        if any(result.get("external_id") for result in results.values()):
            external_ids = property_obj.external_ids or {}
            for channel, result in results.items():
                if result.get("status") == "success" and result.get("external_id"):
                    external_ids[channel] = result["external_id"]
            
            await update_property(
                self.db, 
                db_obj=property_obj,
                obj_in={"external_ids": external_ids}
            )
        
        return {
            "status": "completed",
            "property_id": str(property_id),
            "results": results
        }
    
    async def _sync_property_to_airbnb(self, property_obj: Property) -> Dict[str, Any]:
        """Sync property to Airbnb"""
        # In production, implement real API calls to Airbnb API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Generate a mock external ID if not already present
        external_id = property_obj.external_ids.get(CHANNEL_AIRBNB) if property_obj.external_ids else None
        if not external_id:
            external_id = f"airbnb_{property_obj.id}"[-8:]
        
        return {
            "status": "success",
            "message": "Property synced to Airbnb",
            "external_id": external_id,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def _sync_property_to_booking(self, property_obj: Property) -> Dict[str, Any]:
        """Sync property to Booking.com"""
        # In production, implement real API calls to Booking.com API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Generate a mock external ID if not already present
        external_id = property_obj.external_ids.get(CHANNEL_BOOKING) if property_obj.external_ids else None
        if not external_id:
            external_id = f"booking_{property_obj.id}"[-8:]
        
        return {
            "status": "success",
            "message": "Property synced to Booking.com",
            "external_id": external_id,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def sync_availability(
        self, 
        property_id: str, 
        start_date: str, 
        end_date: str, 
        channels: List[str] = None
    ) -> Dict[str, Any]:
        """
        Sync availability for a property to external channels
        
        Args:
            property_id: The ID of the property
            start_date: Start date for availability sync (ISO format)
            end_date: End date for availability sync (ISO format)
            channels: List of channels to sync with, or None for all connected channels
            
        Returns:
            Dict with sync results
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # If no channels specified, get from property's external_ids
        if not channels and property_obj.external_ids:
            channels = list(property_obj.external_ids.keys())
        
        if not channels:
            return {"status": "error", "message": "No channels specified for sync"}
        
        results = {}
        for channel in channels:
            if channel == CHANNEL_AIRBNB:
                results[channel] = await self._sync_availability_to_airbnb(
                    property_obj, start_date, end_date
                )
            elif channel == CHANNEL_BOOKING:
                results[channel] = await self._sync_availability_to_booking(
                    property_obj, start_date, end_date
                )
            # Add other channel sync methods as needed
        
        return {
            "status": "completed",
            "property_id": str(property_id),
            "start_date": start_date,
            "end_date": end_date,
            "results": results
        }
    
    async def _sync_availability_to_airbnb(
        self, 
        property_obj: Property,
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """Sync availability to Airbnb"""
        # In production, implement real API calls to Airbnb calendar API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        external_id = property_obj.external_ids.get(CHANNEL_AIRBNB) if property_obj.external_ids else None
        if not external_id:
            return {
                "status": "error",
                "message": "Property not linked to Airbnb"
            }
        
        return {
            "status": "success",
            "message": f"Availability synced to Airbnb from {start_date} to {end_date}",
            "external_id": external_id,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def _sync_availability_to_booking(
        self, 
        property_obj: Property,
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """Sync availability to Booking.com"""
        # In production, implement real API calls to Booking.com availability API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        external_id = property_obj.external_ids.get(CHANNEL_BOOKING) if property_obj.external_ids else None
        if not external_id:
            return {
                "status": "error",
                "message": "Property not linked to Booking.com"
            }
        
        return {
            "status": "success",
            "message": f"Availability synced to Booking.com from {start_date} to {end_date}",
            "external_id": external_id,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def import_bookings(
        self, 
        property_id: str, 
        start_date: str, 
        end_date: str, 
        channels: List[str] = None
    ) -> Dict[str, Any]:
        """
        Import bookings from external channels
        
        Args:
            property_id: The ID of the property
            start_date: Start date for bookings import (ISO format)
            end_date: End date for bookings import (ISO format)
            channels: List of channels to import from, or None for all connected channels
            
        Returns:
            Dict with import results
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # If no channels specified, get from property's external_ids
        if not channels and property_obj.external_ids:
            channels = list(property_obj.external_ids.keys())
        
        if not channels:
            return {"status": "error", "message": "No channels specified for import"}
        
        results = {}
        new_bookings_count = 0
        
        for channel in channels:
            if channel == CHANNEL_AIRBNB:
                channel_result = await self._import_bookings_from_airbnb(
                    property_obj, start_date, end_date
                )
                results[channel] = channel_result
                new_bookings_count += channel_result.get("imported_count", 0)
                
            elif channel == CHANNEL_BOOKING:
                channel_result = await self._import_bookings_from_booking(
                    property_obj, start_date, end_date
                )
                results[channel] = channel_result
                new_bookings_count += channel_result.get("imported_count", 0)
            
            # Add other channel import methods as needed
        
        return {
            "status": "completed",
            "property_id": str(property_id),
            "start_date": start_date,
            "end_date": end_date,
            "total_imported": new_bookings_count,
            "results": results
        }
    
    async def _import_bookings_from_airbnb(
        self, 
        property_obj: Property,
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """Import bookings from Airbnb"""
        # In production, implement real API calls to Airbnb bookings API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        external_id = property_obj.external_ids.get(CHANNEL_AIRBNB) if property_obj.external_ids else None
        if not external_id:
            return {
                "status": "error",
                "message": "Property not linked to Airbnb",
                "imported_count": 0
            }
        
        # Mock data for demonstration
        # In production, this would be real data from the API
        mock_bookings = [
            {
                "id": f"airbnb_booking_{datetime.now().timestamp()}",
                "check_in": (datetime.fromisoformat(start_date) + timedelta(days=5)).isoformat(),
                "check_out": (datetime.fromisoformat(start_date) + timedelta(days=10)).isoformat(),
                "guest_name": "John Doe",
                "guest_email": "john.doe@example.com",
                "guest_phone": "+1234567890",
                "num_guests": 2,
                "total_price": 750.00,
                "status": "confirmed",
            }
        ]
        
        imported_count = 0
        for booking_data in mock_bookings:
            # Check if booking already exists by external ID
            # In production, implement proper booking matching logic
            
            # Create new booking
            booking_obj = Booking(
                property_id=property_obj.id,
                user_id=property_obj.owner_id,  # Set owner as the user for imported bookings
                check_in_date=booking_data["check_in"],
                check_out_date=booking_data["check_out"],
                number_of_guests=booking_data["num_guests"],
                status=BookingStatus.CONFIRMED,
                total_price=booking_data["total_price"],
                payment_status=PaymentStatus.PAID,  # Assume paid for external bookings
                guest_name=booking_data["guest_name"],
                guest_email=booking_data["guest_email"],
                guest_phone=booking_data.get("guest_phone"),
                channel=CHANNEL_AIRBNB,
                external_id=booking_data["id"],
            )
            
            self.db.add(booking_obj)
            imported_count += 1
        
        await self.db.commit()
        
        return {
            "status": "success",
            "message": f"Imported {imported_count} bookings from Airbnb",
            "imported_count": imported_count,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def _import_bookings_from_booking(
        self, 
        property_obj: Property,
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """Import bookings from Booking.com"""
        # In production, implement real API calls to Booking.com reservations API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        external_id = property_obj.external_ids.get(CHANNEL_BOOKING) if property_obj.external_ids else None
        if not external_id:
            return {
                "status": "error",
                "message": "Property not linked to Booking.com",
                "imported_count": 0
            }
        
        # Mock data for demonstration
        # In production, this would be real data from the API
        mock_bookings = [
            {
                "id": f"booking_reservation_{datetime.now().timestamp()}",
                "check_in": (datetime.fromisoformat(start_date) + timedelta(days=15)).isoformat(),
                "check_out": (datetime.fromisoformat(start_date) + timedelta(days=18)).isoformat(),
                "guest_name": "Jane Smith",
                "guest_email": "jane.smith@example.com",
                "guest_phone": "+9876543210",
                "num_guests": 3,
                "total_price": 450.00,
                "status": "confirmed",
            }
        ]
        
        imported_count = 0
        for booking_data in mock_bookings:
            # Check if booking already exists by external ID
            # In production, implement proper booking matching logic
            
            # Create new booking
            booking_obj = Booking(
                property_id=property_obj.id,
                user_id=property_obj.owner_id,  # Set owner as the user for imported bookings
                check_in_date=booking_data["check_in"],
                check_out_date=booking_data["check_out"],
                number_of_guests=booking_data["num_guests"],
                status=BookingStatus.CONFIRMED,
                total_price=booking_data["total_price"],
                payment_status=PaymentStatus.PAID,  # Assume paid for external bookings
                guest_name=booking_data["guest_name"],
                guest_email=booking_data["guest_email"],
                guest_phone=booking_data.get("guest_phone"),
                channel=CHANNEL_BOOKING,
                external_id=booking_data["id"],
            )
            
            self.db.add(booking_obj)
            imported_count += 1
        
        await self.db.commit()
        
        return {
            "status": "success",
            "message": f"Imported {imported_count} bookings from Booking.com",
            "imported_count": imported_count,
            "sync_time": datetime.utcnow().isoformat()
        }
    
    async def export_booking(self, booking_id: str, channel: str) -> Dict[str, Any]:
        """
        Export a booking to an external channel
        
        Args:
            booking_id: The ID of the booking to export
            channel: The channel to export to
            
        Returns:
            Dict with export result
        """
        booking_obj = await get_booking(self.db, id=booking_id)
        if not booking_obj:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        property_obj = await get_property(self.db, id=booking_obj.property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Check if property is connected to the channel
        if (not property_obj.external_ids or 
            not property_obj.external_ids.get(channel)):
            return {
                "status": "error",
                "message": f"Property not linked to {channel}"
            }
        
        if channel == CHANNEL_AIRBNB:
            return await self._export_booking_to_airbnb(booking_obj, property_obj)
        elif channel == CHANNEL_BOOKING:
            return await self._export_booking_to_booking(booking_obj, property_obj)
        else:
            return {
                "status": "error",
                "message": f"Unsupported channel: {channel}"
            }
    
    async def _export_booking_to_airbnb(
        self,
        booking_obj: Booking,
        property_obj: Property
    ) -> Dict[str, Any]:
        """Export booking to Airbnb"""
        # In production, implement real API calls to Airbnb API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        return {
            "status": "success",
            "message": "Booking exported to Airbnb",
            "booking_id": str(booking_obj.id),
            "external_property_id": property_obj.external_ids.get(CHANNEL_AIRBNB),
            "external_booking_id": f"airbnb_booking_{datetime.now().timestamp()}",
            "export_time": datetime.utcnow().isoformat()
        }
    
    async def _export_booking_to_booking(
        self,
        booking_obj: Booking,
        property_obj: Property
    ) -> Dict[str, Any]:
        """Export booking to Booking.com"""
        # In production, implement real API calls to Booking.com API
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        return {
            "status": "success",
            "message": "Booking exported to Booking.com",
            "booking_id": str(booking_obj.id),
            "external_property_id": property_obj.external_ids.get(CHANNEL_BOOKING),
            "external_booking_id": f"booking_reservation_{datetime.now().timestamp()}",
            "export_time": datetime.utcnow().isoformat()
        }
    
    async def get_channel_performance(
        self, 
        property_id: str,
        start_date: str,
        end_date: str
    ) -> Dict[str, Any]:
        """
        Get performance metrics for each channel for a property
        
        Args:
            property_id: The ID of the property
            start_date: Start date for metrics (ISO format)
            end_date: End date for metrics (ISO format)
            
        Returns:
            Dict with performance metrics by channel
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Get all bookings for the property in the date range
        from sqlalchemy import select, and_, or_, func
        from app.models.booking import Booking
        
        query = (
            select(Booking)
            .filter(
                Booking.property_id == property_id,
                or_(
                    and_(
                        Booking.check_in_date >= start_date,
                        Booking.check_in_date <= end_date
                    ),
                    and_(
                        Booking.check_out_date >= start_date,
                        Booking.check_out_date <= end_date
                    )
                )
            )
        )
        
        result = await self.db.execute(query)
        bookings = result.scalars().all()
        
        # Group bookings by channel and calculate metrics
        channels = {}
        
        # Initialize with known channels
        if property_obj.external_ids:
            for channel in property_obj.external_ids.keys():
                channels[channel] = {
                    "bookings_count": 0,
                    "total_revenue": 0,
                    "avg_booking_value": 0,
                    "avg_stay_length": 0,
                    "occupancy_percentage": 0,
                }
        
        # Add direct bookings channel
        channels["direct"] = {
            "bookings_count": 0,
            "total_revenue": 0,
            "avg_booking_value": 0,
            "avg_stay_length": 0,
            "occupancy_percentage": 0,
        }
        
        # Calculate total days in period
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
        total_days = (end - start).days + 1
        
        # Calculate booked days per channel
        booked_days_by_channel = {}
        for channel_name in channels.keys():
            booked_days_by_channel[channel_name] = 0
        
        for booking in bookings:
            channel = booking.channel or "direct"
            if channel not in channels:
                channels[channel] = {
                    "bookings_count": 0,
                    "total_revenue": 0,
                    "avg_booking_value": 0,
                    "avg_stay_length": 0,
                    "occupancy_percentage": 0,
                }
            
            # Increment booking count
            channels[channel]["bookings_count"] += 1
            
            # Add revenue
            channels[channel]["total_revenue"] += booking.total_price
            
            # Calculate stay length
            check_in = datetime.fromisoformat(booking.check_in_date)
            check_out = datetime.fromisoformat(booking.check_out_date)
            stay_length = (check_out - check_in).days
            
            # Update stay length total (for calculating average later)
            if "stay_length_total" not in channels[channel]:
                channels[channel]["stay_length_total"] = 0
            channels[channel]["stay_length_total"] += stay_length
            
            # Count booked days in date range
            for day_offset in range(stay_length):
                current_date = check_in + timedelta(days=day_offset)
                if start <= current_date <= end:
                    booked_days_by_channel[channel] += 1
        
        # Calculate final metrics
        for channel, metrics in channels.items():
            # Calculate average booking value
            if metrics["bookings_count"] > 0:
                metrics["avg_booking_value"] = round(
                    metrics["total_revenue"] / metrics["bookings_count"], 2
                )
                metrics["avg_stay_length"] = round(
                    metrics["stay_length_total"] / metrics["bookings_count"], 1
                )
            
            # Calculate occupancy
            metrics["occupancy_percentage"] = round(
                (booked_days_by_channel.get(channel, 0) / total_days) * 100, 1
            )
            
            # Remove temp field
            if "stay_length_total" in metrics:
                del metrics["stay_length_total"]
        
        return {
            "property_id": str(property_id),
            "start_date": start_date,
            "end_date": end_date,
            "channels": channels,
            "total_bookings": sum(c["bookings_count"] for c in channels.values()),
            "total_revenue": sum(c["total_revenue"] for c in channels.values()),
            "overall_occupancy": round(
                sum(booked_days_by_channel.values()) / (total_days * len(channels)) * 100 
                if len(channels) > 0 else 0, 
                1
            ),
        }