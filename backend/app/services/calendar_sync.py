"""
Calendar Sync Service for managing availability across different calendar systems.
This service handles syncing calendars with external sources like Google Calendar,
iCalendar feeds, and other calendar systems.
"""
import asyncio
import logging
import re
from datetime import datetime, timedelta, date
from typing import Dict, List, Optional, Any, Union, Tuple
from uuid import UUID

import httpx
import icalendar
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from sqlalchemy import select

from app.core.config import settings
from app.models.property import Property, UnavailableDate
from app.models.booking import Booking, BookingStatus
from app.crud.property import get as get_property, update as update_property
from app.crud.booking import create as create_booking, get_by_external_id

logger = logging.getLogger(__name__)

# Calendar Types
CALENDAR_GOOGLE = "google"
CALENDAR_ICAL = "ical"
CALENDAR_AIRBNB = "airbnb"
CALENDAR_BOOKING = "booking"


class CalendarSync:
    """
    Service for syncing availability calendars with external sources
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
        # Configuration
        self.config = {
            CALENDAR_GOOGLE: {
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            },
        }
    
    async def connect_calendar(
        self, property_id: str, calendar_type: str, config: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Connect an external calendar to a property
        
        Args:
            property_id: The ID of the property
            calendar_type: The type of calendar (google, ical, etc)
            config: Calendar-specific configuration parameters
            
        Returns:
            Dict containing connection status and details
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        try:
            if calendar_type == CALENDAR_GOOGLE:
                return await self._connect_google_calendar(property_obj, config)
            elif calendar_type == CALENDAR_ICAL:
                return await self._connect_ical_calendar(property_obj, config)
            else:
                raise ValueError(f"Unsupported calendar type: {calendar_type}")
        except Exception as e:
            logger.error(f"Error connecting calendar: {str(e)}")
            raise HTTPException(
                status_code=400, 
                detail=f"Failed to connect calendar: {str(e)}"
            )
    
    async def _connect_google_calendar(
        self, property_obj: Property, config: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Connect Google Calendar"""
        # In production, implement OAuth flow and token storage
        # For this example, we'll just store the calendar ID
        
        # Validate required config parameters
        if "calendar_id" not in config:
            raise ValueError("Google Calendar ID is required")
        
        # Update property with calendar information
        calendar_info = property_obj.calendar_info or {}
        calendar_info[CALENDAR_GOOGLE] = {
            "calendar_id": config["calendar_id"],
            "connected_at": datetime.utcnow().isoformat(),
            "sync_token": None,  # Google Calendar sync token for efficient syncing
            "two_way_sync": config.get("two_way_sync", True),
        }
        
        await update_property(
            self.db,
            db_obj=property_obj,
            obj_in={"calendar_info": calendar_info}
        )
        
        return {
            "status": "connected",
            "calendar_type": CALENDAR_GOOGLE,
            "calendar_id": config["calendar_id"],
            "property_id": str(property_obj.id),
            "connected_at": calendar_info[CALENDAR_GOOGLE]["connected_at"],
            "two_way_sync": calendar_info[CALENDAR_GOOGLE]["two_way_sync"],
        }
    
    async def _connect_ical_calendar(
        self, property_obj: Property, config: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Connect iCalendar feed"""
        # Validate required config parameters
        if "feed_url" not in config:
            raise ValueError("iCalendar feed URL is required")
        
        # Validate URL format
        if not re.match(r'^https?://', config["feed_url"]):
            raise ValueError("Invalid iCalendar feed URL format")
        
        # Update property with calendar information
        calendar_info = property_obj.calendar_info or {}
        
        # For iCal feeds, we might have multiple feeds for the same property
        if CALENDAR_ICAL not in calendar_info:
            calendar_info[CALENDAR_ICAL] = []
        
        # Check if this feed is already connected
        feed_exists = False
        for feed in calendar_info[CALENDAR_ICAL]:
            if feed["feed_url"] == config["feed_url"]:
                feed["connected_at"] = datetime.utcnow().isoformat()
                feed["last_synced"] = None
                feed["name"] = config.get("name", "iCal Feed")
                feed_exists = True
                break
        
        if not feed_exists:
            calendar_info[CALENDAR_ICAL].append({
                "feed_url": config["feed_url"],
                "connected_at": datetime.utcnow().isoformat(),
                "last_synced": None,
                "name": config.get("name", "iCal Feed"),
                "etag": None,
            })
        
        await update_property(
            self.db,
            db_obj=property_obj,
            obj_in={"calendar_info": calendar_info}
        )
        
        # Try to sync the calendar immediately to verify it works
        try:
            await self._sync_ical_feed(
                property_obj, 
                config["feed_url"], 
                config.get("name", "iCal Feed")
            )
        except Exception as e:
            # If sync fails, we still keep the connection but log the error
            logger.error(f"Initial iCal sync failed: {str(e)}")
        
        return {
            "status": "connected",
            "calendar_type": CALENDAR_ICAL,
            "feed_url": config["feed_url"],
            "name": config.get("name", "iCal Feed"),
            "property_id": str(property_obj.id),
            "connected_at": datetime.utcnow().isoformat(),
        }
    
    async def sync_calendars(
        self, property_id: str, calendar_types: List[str] = None
    ) -> Dict[str, Any]:
        """
        Sync calendars for a property
        
        Args:
            property_id: The ID of the property
            calendar_types: List of calendar types to sync, or None for all
            
        Returns:
            Dict with sync results for each calendar
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        if not property_obj.calendar_info:
            return {
                "status": "error",
                "message": "No calendars connected to this property"
            }
        
        # If no calendar types specified, sync all connected calendars
        if not calendar_types:
            calendar_types = list(property_obj.calendar_info.keys())
        
        results = {}
        
        for calendar_type in calendar_types:
            if calendar_type not in property_obj.calendar_info:
                results[calendar_type] = {
                    "status": "error",
                    "message": f"No {calendar_type} calendar connected"
                }
                continue
            
            try:
                if calendar_type == CALENDAR_GOOGLE:
                    results[calendar_type] = await self._sync_google_calendar(property_obj)
                elif calendar_type == CALENDAR_ICAL:
                    # For iCal, we need to sync each feed
                    ical_results = []
                    for feed in property_obj.calendar_info[CALENDAR_ICAL]:
                        ical_result = await self._sync_ical_feed(
                            property_obj, 
                            feed["feed_url"], 
                            feed.get("name", "iCal Feed")
                        )
                        ical_results.append(ical_result)
                    
                    results[calendar_type] = {
                        "status": "completed",
                        "feeds_synced": len(ical_results),
                        "results": ical_results
                    }
                else:
                    results[calendar_type] = {
                        "status": "error",
                        "message": f"Unsupported calendar type: {calendar_type}"
                    }
            except Exception as e:
                logger.error(f"Error syncing {calendar_type} calendar: {str(e)}")
                results[calendar_type] = {
                    "status": "error",
                    "message": str(e)
                }
        
        return {
            "status": "completed",
            "property_id": str(property_id),
            "results": results
        }
    
    async def _sync_google_calendar(self, property_obj: Property) -> Dict[str, Any]:
        """Sync with Google Calendar"""
        # In production, implement real Google Calendar API integration
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        calendar_info = property_obj.calendar_info[CALENDAR_GOOGLE]
        calendar_id = calendar_info["calendar_id"]
        
        # Mock event data for demonstration
        # In production, this would come from Google Calendar API
        events = [
            {
                "id": f"google_event_{datetime.now().timestamp()}",
                "summary": "Reservation",
                "start": {
                    "date": (datetime.now() + timedelta(days=20)).strftime("%Y-%m-%d")
                },
                "end": {
                    "date": (datetime.now() + timedelta(days=25)).strftime("%Y-%m-%d")
                },
                "description": "External booking via Google Calendar",
            }
        ]
        
        # Process events to create unavailable dates or bookings
        for event in events:
            # Check if this event is already processed
            # In production, implement proper event deduplication
            
            # Create unavailable date
            start_date = event["start"]["date"]
            end_date = event["end"]["date"]
            
            # For demo purposes, we'll create an unavailable date
            unavailable_date = UnavailableDate(
                property_id=property_obj.id,
                date_from=start_date,
                date_to=end_date,
                reason=f"Google Calendar: {event['summary']}"
            )
            
            self.db.add(unavailable_date)
        
        # Update sync token
        calendar_info["last_synced"] = datetime.utcnow().isoformat()
        calendar_info["sync_token"] = f"mock_sync_token_{datetime.now().timestamp()}"
        
        await update_property(
            self.db,
            db_obj=property_obj,
            obj_in={"calendar_info": property_obj.calendar_info}
        )
        
        await self.db.commit()
        
        return {
            "status": "success",
            "calendar_id": calendar_id,
            "events_processed": len(events),
            "last_synced": calendar_info["last_synced"]
        }
    
    async def _sync_ical_feed(
        self, property_obj: Property, feed_url: str, feed_name: str
    ) -> Dict[str, Any]:
        """Sync with iCalendar feed"""
        # In production, fetch the actual iCal feed and process it
        # Simulated implementation for development
        
        try:
            # Simulate fetching iCal feed
            await asyncio.sleep(1)  # Simulate API call
            
            # Mock iCal data for demonstration
            start_date = (datetime.now() + timedelta(days=30)).strftime("%Y%m%d")
            end_date = (datetime.now() + timedelta(days=33)).strftime("%Y%m%d")
            uid = f"ical_event_{datetime.now().timestamp()}"
            
            ical_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Habibi Dashboard//iCal Feed//EN
BEGIN:VEVENT
SUMMARY:Blocked for maintenance
DTSTART;VALUE=DATE:{start_date}
DTEND;VALUE=DATE:{end_date}
UID:{uid}
DESCRIPTION:Property maintenance
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR"""
            
            # Parse iCal content
            calendar = icalendar.Calendar.from_ical(ical_content)
            
            # Process events
            events_processed = 0
            for component in calendar.walk():
                if component.name == "VEVENT":
                    # Extract event data
                    summary = str(component.get('summary', 'Reserved'))
                    description = str(component.get('description', ''))
                    
                    # Handle date format
                    start = component.get('dtstart').dt
                    end = component.get('dtend').dt
                    
                    # Convert to string format
                    if isinstance(start, date):
                        start_date = start.isoformat()
                    else:
                        start_date = start.date().isoformat()
                        
                    if isinstance(end, date):
                        end_date = end.isoformat()
                    else:
                        end_date = end.date().isoformat()
                    
                    # Create unavailable date
                    unavailable_date = UnavailableDate(
                        property_id=property_obj.id,
                        date_from=start_date,
                        date_to=end_date,
                        reason=f"iCal Feed ({feed_name}): {summary}"
                    )
                    
                    self.db.add(unavailable_date)
                    events_processed += 1
            
            # Update calendar info with last synced time
            calendar_info = property_obj.calendar_info
            for feed in calendar_info[CALENDAR_ICAL]:
                if feed["feed_url"] == feed_url:
                    feed["last_synced"] = datetime.utcnow().isoformat()
                    feed["etag"] = f"mock_etag_{datetime.now().timestamp()}"
                    break
            
            await update_property(
                self.db,
                db_obj=property_obj,
                obj_in={"calendar_info": calendar_info}
            )
            
            await self.db.commit()
            
            return {
                "status": "success",
                "feed_url": feed_url,
                "feed_name": feed_name,
                "events_processed": events_processed,
                "last_synced": datetime.utcnow().isoformat()
            }
        
        except Exception as e:
            logger.error(f"Error syncing iCal feed: {str(e)}")
            return {
                "status": "error",
                "feed_url": feed_url,
                "feed_name": feed_name,
                "message": str(e)
            }
    
    async def export_calendar(self, property_id: str) -> Dict[str, Any]:
        """
        Generate iCalendar feed URL for a property's availability
        
        Args:
            property_id: The ID of the property
            
        Returns:
            Dict with calendar export details
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Generate a unique token for this property's calendar feed
        # In production, this should be a secure unique token stored in the database
        calendar_token = f"calendar_{property_id}"
        
        # Generate feed URL
        feed_url = f"{settings.API_BASE_URL}/calendars/{calendar_token}/feed.ics"
        
        return {
            "property_id": str(property_id),
            "feed_url": feed_url,
            "property_name": property_obj.name,
            "instructions": "Add this URL to your calendar app to subscribe to this property's availability"
        }
    
    async def generate_ical_feed(self, property_id: str) -> str:
        """
        Generate iCalendar feed content for a property
        
        Args:
            property_id: The ID of the property
            
        Returns:
            String with iCalendar content
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Create iCalendar object
        cal = icalendar.Calendar()
        cal.add('prodid', f'-//Habibi Dashboard//Property {property_obj.name}//')
        cal.add('version', '2.0')
        
        # Query unavailable dates and bookings
        query = select(UnavailableDate).filter(UnavailableDate.property_id == property_id)
        result = await self.db.execute(query)
        unavailable_dates = result.scalars().all()
        
        # Add unavailable dates as events
        for unavailable in unavailable_dates:
            event = icalendar.Event()
            event.add('summary', f"{property_obj.name} - Unavailable")
            event.add('description', unavailable.reason or "Property not available")
            
            # Parse dates
            start_date = datetime.fromisoformat(unavailable.date_from).date()
            end_date = datetime.fromisoformat(unavailable.date_to).date()
            
            event.add('dtstart', start_date)
            event.add('dtend', end_date)
            event.add('uid', f"unavail_{unavailable.id}")
            event.add('status', 'CONFIRMED')
            
            cal.add_component(event)
        
        # Query confirmed bookings
        query = select(Booking).filter(
            Booking.property_id == property_id,
            Booking.status == BookingStatus.CONFIRMED
        )
        result = await self.db.execute(query)
        bookings = result.scalars().all()
        
        # Add bookings as events
        for booking in bookings:
            event = icalendar.Event()
            event.add('summary', f"{property_obj.name} - Booked")
            # Don't include guest details for privacy
            event.add('description', "Property booked")
            
            # Parse dates
            start_date = datetime.fromisoformat(booking.check_in_date).date()
            end_date = datetime.fromisoformat(booking.check_out_date).date()
            
            event.add('dtstart', start_date)
            event.add('dtend', end_date)
            event.add('uid', f"booking_{booking.id}")
            event.add('status', 'CONFIRMED')
            
            cal.add_component(event)
        
        # Return iCalendar as string
        return cal.to_ical().decode('utf-8')
    
    async def check_availability(
        self, property_id: str, start_date: str, end_date: str
    ) -> Dict[str, Any]:
        """
        Check if a property is available for a specific date range
        
        Args:
            property_id: The ID of the property
            start_date: Start date in ISO format
            end_date: End date in ISO format
            
        Returns:
            Dict indicating availability status
        """
        property_obj = await get_property(self.db, id=property_id)
        if not property_obj:
            raise HTTPException(status_code=404, detail="Property not found")
        
        # Check for unavailable dates
        query = select(UnavailableDate).filter(
            UnavailableDate.property_id == property_id,
            UnavailableDate.date_from <= end_date,
            UnavailableDate.date_to >= start_date
        )
        result = await self.db.execute(query)
        unavailable = result.scalars().first()
        
        if unavailable:
            return {
                "property_id": str(property_id),
                "start_date": start_date,
                "end_date": end_date,
                "is_available": False,
                "reason": unavailable.reason or "Property not available for these dates"
            }
        
        # Check for confirmed bookings
        query = select(Booking).filter(
            Booking.property_id == property_id,
            Booking.status == BookingStatus.CONFIRMED,
            Booking.check_in_date <= end_date,
            Booking.check_out_date >= start_date
        )
        result = await self.db.execute(query)
        booking = result.scalars().first()
        
        if booking:
            return {
                "property_id": str(property_id),
                "start_date": start_date,
                "end_date": end_date,
                "is_available": False,
                "reason": "Property already booked for these dates"
            }
        
        return {
            "property_id": str(property_id),
            "start_date": start_date,
            "end_date": end_date,
            "is_available": True
        }