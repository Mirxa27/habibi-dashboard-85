"""
Payment Processing Service for handling booking payments, refunds, and other financial transactions.
Integrates with payment gateways like Stripe, PayPal, etc.
"""
import asyncio
import logging
import json
import uuid
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union

import httpx
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.models.booking import Booking, BookingStatus, PaymentStatus
from app.models.financial import Transaction, TransactionType
from app.crud.booking import get as get_booking, update as update_booking
from app.crud.property import get as get_property

logger = logging.getLogger(__name__)

# Payment Processor Types
PROCESSOR_STRIPE = "stripe"
PROCESSOR_PAYPAL = "paypal"
PROCESSOR_MOCK = "mock"  # For testing

# Payment Status Mappings
PAYMENT_STATUS_MAPPING = {
    PROCESSOR_STRIPE: {
        "succeeded": PaymentStatus.PAID,
        "pending": PaymentStatus.PENDING,
        "failed": PaymentStatus.FAILED,
        "refunded": PaymentStatus.REFUNDED,
    },
    PROCESSOR_PAYPAL: {
        "COMPLETED": PaymentStatus.PAID,
        "PENDING": PaymentStatus.PENDING,
        "FAILED": PaymentStatus.FAILED,
        "REFUNDED": PaymentStatus.REFUNDED,
    },
}


class PaymentProcessor:
    """
    Service for processing payments and managing transactions
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.default_processor = settings.DEFAULT_PAYMENT_PROCESSOR
        
        # Configuration for different payment processors
        self.config = {
            PROCESSOR_STRIPE: {
                "api_key": settings.STRIPE_API_KEY,
                "webhook_secret": settings.STRIPE_WEBHOOK_SECRET,
                "success_url": f"{settings.FRONTEND_URL}/booking/success",
                "cancel_url": f"{settings.FRONTEND_URL}/booking/cancel",
            },
            PROCESSOR_PAYPAL: {
                "client_id": settings.PAYPAL_CLIENT_ID,
                "client_secret": settings.PAYPAL_CLIENT_SECRET,
                "is_sandbox": settings.PAYPAL_SANDBOX,
            },
            PROCESSOR_MOCK: {
                "success_rate": 0.95,  # 95% success rate for testing
            }
        }
    
    async def create_payment_intent(
        self, 
        booking_id: str, 
        amount: float, 
        currency: str = "usd",
        processor: str = None,
        payment_method_types: List[str] = None,
        metadata: Dict[str, Any] = None,
    ) -> Dict[str, Any]:
        """
        Create a payment intent for a booking
        
        Args:
            booking_id: The ID of the booking
            amount: The amount to charge in the smallest currency unit (e.g., cents for USD)
            currency: The currency code (e.g., usd, eur)
            processor: The payment processor to use (default to configured default)
            payment_method_types: List of payment method types to accept
            metadata: Additional metadata for the payment
            
        Returns:
            Dict with payment intent details
        """
        processor = processor or self.default_processor
        
        booking_obj = await get_booking(self.db, id=booking_id)
        if not booking_obj:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Format metadata
        metadata = metadata or {}
        metadata.update({
            "booking_id": str(booking_id),
            "property_id": str(booking_obj.property_id),
            "check_in_date": booking_obj.check_in_date,
            "check_out_date": booking_obj.check_out_date,
        })
        
        # Create payment intent with the appropriate processor
        try:
            if processor == PROCESSOR_STRIPE:
                return await self._create_stripe_payment_intent(
                    booking_obj, amount, currency, payment_method_types, metadata
                )
            elif processor == PROCESSOR_PAYPAL:
                return await self._create_paypal_payment(
                    booking_obj, amount, currency, metadata
                )
            elif processor == PROCESSOR_MOCK:
                return await self._create_mock_payment_intent(
                    booking_obj, amount, currency, metadata
                )
            else:
                raise ValueError(f"Unsupported payment processor: {processor}")
        except Exception as e:
            logger.error(f"Payment intent creation error: {str(e)}")
            raise HTTPException(
                status_code=400, 
                detail=f"Failed to create payment: {str(e)}"
            )
    
    async def _create_stripe_payment_intent(
        self,
        booking_obj: Booking,
        amount: float,
        currency: str,
        payment_method_types: List[str],
        metadata: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Create payment intent with Stripe"""
        # In production, use the Stripe SDK to create a payment intent
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Convert amount to smallest currency unit (cents for USD)
        amount_in_smallest_unit = int(amount * 100)
        
        # Generate a mock client secret that looks like a Stripe client secret
        client_secret = f"pi_mock_{uuid.uuid4().hex}_secret_{uuid.uuid4().hex[:24]}"
        
        # Record the intent in the booking's payment details
        payment_details = booking_obj.payment_details or {}
        payment_details["stripe"] = {
            "payment_intent_id": f"pi_mock_{uuid.uuid4().hex}",
            "client_secret": client_secret,
            "amount": amount_in_smallest_unit,
            "currency": currency,
            "status": "requires_payment_method",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        # Update booking with payment details
        await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in={"payment_details": payment_details}
        )
        
        return {
            "processor": PROCESSOR_STRIPE,
            "client_secret": client_secret,
            "payment_intent_id": payment_details["stripe"]["payment_intent_id"],
            "amount": amount_in_smallest_unit,
            "currency": currency,
            "status": "requires_payment_method",
            "next_action": "collect_payment_method",
        }
    
    async def _create_paypal_payment(
        self,
        booking_obj: Booking,
        amount: float,
        currency: str,
        metadata: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Create payment with PayPal"""
        # In production, use the PayPal SDK to create a payment
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Generate PayPal-like approval URL
        approval_url = f"https://www.sandbox.paypal.com/checkoutnow?token=mock_{uuid.uuid4().hex}"
        
        # Record the payment in the booking's payment details
        payment_details = booking_obj.payment_details or {}
        payment_id = f"PAY-MOCK{uuid.uuid4().hex[:20].upper()}"
        payment_details["paypal"] = {
            "payment_id": payment_id,
            "amount": amount,
            "currency": currency,
            "status": "CREATED",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        # Update booking with payment details
        await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in={"payment_details": payment_details}
        )
        
        return {
            "processor": PROCESSOR_PAYPAL,
            "payment_id": payment_id,
            "approval_url": approval_url,
            "amount": amount,
            "currency": currency,
            "status": "CREATED",
            "next_action": "redirect",
            "redirect_url": approval_url,
        }
    
    async def _create_mock_payment_intent(
        self,
        booking_obj: Booking,
        amount: float,
        currency: str,
        metadata: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Create a mock payment intent for testing"""
        await asyncio.sleep(0.5)  # Simulate API call
        
        # Record the mock payment in the booking's payment details
        payment_details = booking_obj.payment_details or {}
        payment_id = f"MOCK-{uuid.uuid4().hex[:16]}"
        payment_details["mock"] = {
            "payment_id": payment_id,
            "amount": amount,
            "currency": currency,
            "status": "created",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        # Update booking with payment details
        await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in={"payment_details": payment_details}
        )
        
        return {
            "processor": PROCESSOR_MOCK,
            "payment_id": payment_id,
            "client_secret": f"secret_{uuid.uuid4().hex}",
            "amount": amount,
            "currency": currency,
            "status": "created",
            "next_action": "confirm",
        }
    
    async def confirm_payment(
        self, 
        booking_id: str, 
        payment_id: str,
        processor: str = None,
        payment_details: Dict[str, Any] = None,
    ) -> Dict[str, Any]:
        """
        Confirm a payment for a booking
        
        Args:
            booking_id: The ID of the booking
            payment_id: The ID of the payment to confirm
            processor: The payment processor to use
            payment_details: Additional payment details for confirmation
            
        Returns:
            Dict with confirmation result
        """
        processor = processor or self.default_processor
        
        booking_obj = await get_booking(self.db, id=booking_id)
        if not booking_obj:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Check if the payment exists in booking's payment details
        if not booking_obj.payment_details or processor not in booking_obj.payment_details:
            raise HTTPException(
                status_code=400, 
                detail=f"No {processor} payment found for this booking"
            )
        
        # Check if the payment ID matches
        stored_payment_id = booking_obj.payment_details[processor]["payment_id"]
        if stored_payment_id != payment_id:
            raise ValueError(f"Payment ID mismatch: {payment_id} vs {stored_payment_id}")
        
        # Confirm payment with the appropriate processor
        try:
            if processor == PROCESSOR_STRIPE:
                return await self._confirm_stripe_payment(
                    booking_obj, payment_id, payment_details
                )
            elif processor == PROCESSOR_PAYPAL:
                return await self._confirm_paypal_payment(
                    booking_obj, payment_id, payment_details
                )
            elif processor == PROCESSOR_MOCK:
                return await self._confirm_mock_payment(
                    booking_obj, payment_id, payment_details
                )
            else:
                raise ValueError(f"Unsupported payment processor: {processor}")
        except Exception as e:
            logger.error(f"Payment confirmation error: {str(e)}")
            raise HTTPException(
                status_code=400, 
                detail=f"Failed to confirm payment: {str(e)}"
            )
    
    async def _confirm_stripe_payment(
        self,
        booking_obj: Booking,
        payment_intent_id: str,
        payment_details: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Confirm payment with Stripe"""
        # In production, use the Stripe SDK to confirm a payment intent
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Update the payment status in the booking's payment details
        stored_payment_details = booking_obj.payment_details["stripe"]
        stored_payment_details["status"] = "succeeded"
        stored_payment_details["confirmed_at"] = datetime.utcnow().isoformat()
        
        # Update booking status
        booking_updates = {
            "payment_details": booking_obj.payment_details,
            "payment_status": PaymentStatus.PAID,
            "status": BookingStatus.CONFIRMED,
        }
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create transaction record
        transaction = Transaction(
            amount=stored_payment_details["amount"] / 100,  # Convert cents to dollars
            transaction_type=TransactionType.BOOKING_PAYMENT,
            description=f"Payment for booking {booking_obj.id}",
            date=datetime.utcnow().isoformat(),
            is_income=True,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=payment_intent_id,
            payment_details={
                "processor": PROCESSOR_STRIPE,
                "payment_id": payment_intent_id,
                "payment_method": payment_details.get("payment_method", "card"),
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_intent_id,
            "amount": stored_payment_details["amount"] / 100,
            "currency": stored_payment_details["currency"],
            "status": "succeeded",
            "transaction_id": str(transaction.id),
        }
    
    async def _confirm_paypal_payment(
        self,
        booking_obj: Booking,
        payment_id: str,
        payment_details: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Confirm payment with PayPal"""
        # In production, use the PayPal SDK to execute a payment
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Update the payment status in the booking's payment details
        stored_payment_details = booking_obj.payment_details["paypal"]
        stored_payment_details["status"] = "COMPLETED"
        stored_payment_details["confirmed_at"] = datetime.utcnow().isoformat()
        
        # Update booking status
        booking_updates = {
            "payment_details": booking_obj.payment_details,
            "payment_status": PaymentStatus.PAID,
            "status": BookingStatus.CONFIRMED,
        }
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create transaction record
        transaction = Transaction(
            amount=stored_payment_details["amount"],
            transaction_type=TransactionType.BOOKING_PAYMENT,
            description=f"PayPal payment for booking {booking_obj.id}",
            date=datetime.utcnow().isoformat(),
            is_income=True,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=payment_id,
            payment_details={
                "processor": PROCESSOR_PAYPAL,
                "payment_id": payment_id,
                "payer_id": payment_details.get("payer_id", ""),
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_id,
            "amount": stored_payment_details["amount"],
            "currency": stored_payment_details["currency"],
            "status": "COMPLETED",
            "transaction_id": str(transaction.id),
        }
    
    async def _confirm_mock_payment(
        self,
        booking_obj: Booking,
        payment_id: str,
        payment_details: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Confirm mock payment for testing"""
        await asyncio.sleep(0.5)  # Simulate API call
        
        # Using the success rate to determine if payment succeeds
        success_rate = self.config[PROCESSOR_MOCK].get("success_rate", 0.95)
        import random
        success = random.random() < success_rate
        
        if not success:
            # Update payment status to failed
            booking_obj.payment_details["mock"]["status"] = "failed"
            booking_obj.payment_details["mock"]["failed_at"] = datetime.utcnow().isoformat()
            
            await update_booking(
                self.db,
                db_obj=booking_obj,
                obj_in={
                    "payment_details": booking_obj.payment_details,
                    "payment_status": PaymentStatus.FAILED,
                }
            )
            
            return {
                "success": False,
                "booking_id": str(booking_obj.id),
                "payment_id": payment_id,
                "status": "failed",
                "error": "Mock payment failure for testing",
            }
        
        # Payment succeeded
        stored_payment_details = booking_obj.payment_details["mock"]
        stored_payment_details["status"] = "succeeded"
        stored_payment_details["confirmed_at"] = datetime.utcnow().isoformat()
        
        # Update booking status
        booking_updates = {
            "payment_details": booking_obj.payment_details,
            "payment_status": PaymentStatus.PAID,
            "status": BookingStatus.CONFIRMED,
        }
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create transaction record
        transaction = Transaction(
            amount=stored_payment_details["amount"],
            transaction_type=TransactionType.BOOKING_PAYMENT,
            description=f"Mock payment for booking {booking_obj.id}",
            date=datetime.utcnow().isoformat(),
            is_income=True,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=payment_id,
            payment_details={
                "processor": PROCESSOR_MOCK,
                "payment_id": payment_id,
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_id,
            "amount": stored_payment_details["amount"],
            "currency": stored_payment_details["currency"],
            "status": "succeeded",
            "transaction_id": str(transaction.id),
        }
    
    async def refund_payment(
        self, 
        booking_id: str, 
        amount: Optional[float] = None,
        reason: str = None,
        processor: str = None,
    ) -> Dict[str, Any]:
        """
        Refund a payment for a booking
        
        Args:
            booking_id: The ID of the booking
            amount: The amount to refund (default to full amount if None)
            reason: The reason for the refund
            processor: The payment processor to use
            
        Returns:
            Dict with refund result
        """
        processor = processor or self.default_processor
        
        booking_obj = await get_booking(self.db, id=booking_id)
        if not booking_obj:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Check if the booking has been paid
        if booking_obj.payment_status != PaymentStatus.PAID:
            raise HTTPException(
                status_code=400, 
                detail="Cannot refund a booking that hasn't been paid"
            )
        
        # Check if the payment exists in booking's payment details
        if not booking_obj.payment_details or processor not in booking_obj.payment_details:
            raise HTTPException(
                status_code=400, 
                detail=f"No {processor} payment found for this booking"
            )
        
        # Process the refund with the appropriate processor
        try:
            if processor == PROCESSOR_STRIPE:
                return await self._refund_stripe_payment(
                    booking_obj, amount, reason
                )
            elif processor == PROCESSOR_PAYPAL:
                return await self._refund_paypal_payment(
                    booking_obj, amount, reason
                )
            elif processor == PROCESSOR_MOCK:
                return await self._refund_mock_payment(
                    booking_obj, amount, reason
                )
            else:
                raise ValueError(f"Unsupported payment processor: {processor}")
        except Exception as e:
            logger.error(f"Payment refund error: {str(e)}")
            raise HTTPException(
                status_code=400, 
                detail=f"Failed to refund payment: {str(e)}"
            )
    
    async def _refund_stripe_payment(
        self,
        booking_obj: Booking,
        amount: Optional[float] = None,
        reason: str = None,
    ) -> Dict[str, Any]:
        """Refund payment with Stripe"""
        # In production, use the Stripe SDK to create a refund
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Get payment details
        payment_details = booking_obj.payment_details["stripe"]
        payment_id = payment_details["payment_intent_id"]
        
        # Determine refund amount (default to full amount)
        refund_amount = amount
        if refund_amount is None:
            refund_amount = payment_details["amount"] / 100  # Convert cents to dollars
        else:
            # Convert refund amount to cents for Stripe
            refund_amount_cents = int(refund_amount * 100)
        
        # Check if refund amount is valid
        if refund_amount > payment_details["amount"] / 100:
            raise ValueError("Refund amount cannot exceed the payment amount")
        
        # Update payment details with refund information
        if "refunds" not in payment_details:
            payment_details["refunds"] = []
        
        refund_id = f"re_mock_{uuid.uuid4().hex}"
        refund_info = {
            "id": refund_id,
            "amount": refund_amount,
            "reason": reason,
            "status": "succeeded",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        payment_details["refunds"].append(refund_info)
        
        # Update booking status if full refund
        is_full_refund = refund_amount >= payment_details["amount"] / 100
        
        booking_updates = {
            "payment_details": booking_obj.payment_details,
        }
        
        if is_full_refund:
            booking_updates["payment_status"] = PaymentStatus.REFUNDED
            booking_updates["status"] = BookingStatus.CANCELLED
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create refund transaction
        transaction = Transaction(
            amount=refund_amount,
            transaction_type=TransactionType.REFUND,
            description=f"Refund for booking {booking_obj.id}" + (f": {reason}" if reason else ""),
            date=datetime.utcnow().isoformat(),
            is_income=False,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=refund_id,
            payment_details={
                "processor": PROCESSOR_STRIPE,
                "payment_id": payment_id,
                "refund_id": refund_id,
                "is_full_refund": is_full_refund,
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_id,
            "refund_id": refund_id,
            "amount": refund_amount,
            "currency": payment_details["currency"],
            "is_full_refund": is_full_refund,
            "status": "succeeded",
            "transaction_id": str(transaction.id),
        }
    
    async def _refund_paypal_payment(
        self,
        booking_obj: Booking,
        amount: Optional[float] = None,
        reason: str = None,
    ) -> Dict[str, Any]:
        """Refund payment with PayPal"""
        # In production, use the PayPal SDK to create a refund
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        # Get payment details
        payment_details = booking_obj.payment_details["paypal"]
        payment_id = payment_details["payment_id"]
        
        # Determine refund amount (default to full amount)
        refund_amount = amount
        if refund_amount is None:
            refund_amount = payment_details["amount"]
        
        # Check if refund amount is valid
        if refund_amount > payment_details["amount"]:
            raise ValueError("Refund amount cannot exceed the payment amount")
        
        # Update payment details with refund information
        if "refunds" not in payment_details:
            payment_details["refunds"] = []
        
        refund_id = f"REFUND-MOCK{uuid.uuid4().hex[:20].upper()}"
        refund_info = {
            "id": refund_id,
            "amount": refund_amount,
            "reason": reason,
            "status": "COMPLETED",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        payment_details["refunds"].append(refund_info)
        
        # Update booking status if full refund
        is_full_refund = refund_amount >= payment_details["amount"]
        
        booking_updates = {
            "payment_details": booking_obj.payment_details,
        }
        
        if is_full_refund:
            booking_updates["payment_status"] = PaymentStatus.REFUNDED
            booking_updates["status"] = BookingStatus.CANCELLED
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create refund transaction
        transaction = Transaction(
            amount=refund_amount,
            transaction_type=TransactionType.REFUND,
            description=f"PayPal refund for booking {booking_obj.id}" + (f": {reason}" if reason else ""),
            date=datetime.utcnow().isoformat(),
            is_income=False,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=refund_id,
            payment_details={
                "processor": PROCESSOR_PAYPAL,
                "payment_id": payment_id,
                "refund_id": refund_id,
                "is_full_refund": is_full_refund,
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_id,
            "refund_id": refund_id,
            "amount": refund_amount,
            "currency": payment_details["currency"],
            "is_full_refund": is_full_refund,
            "status": "COMPLETED",
            "transaction_id": str(transaction.id),
        }
    
    async def _refund_mock_payment(
        self,
        booking_obj: Booking,
        amount: Optional[float] = None,
        reason: str = None,
    ) -> Dict[str, Any]:
        """Refund mock payment for testing"""
        await asyncio.sleep(0.5)  # Simulate API call
        
        # Get payment details
        payment_details = booking_obj.payment_details["mock"]
        payment_id = payment_details["payment_id"]
        
        # Determine refund amount (default to full amount)
        refund_amount = amount
        if refund_amount is None:
            refund_amount = payment_details["amount"]
        
        # Check if refund amount is valid
        if refund_amount > payment_details["amount"]:
            raise ValueError("Refund amount cannot exceed the payment amount")
        
        # Update payment details with refund information
        if "refunds" not in payment_details:
            payment_details["refunds"] = []
        
        refund_id = f"refund-mock-{uuid.uuid4().hex[:8]}"
        refund_info = {
            "id": refund_id,
            "amount": refund_amount,
            "reason": reason,
            "status": "succeeded",
            "created_at": datetime.utcnow().isoformat(),
        }
        
        payment_details["refunds"].append(refund_info)
        
        # Update booking status if full refund
        is_full_refund = refund_amount >= payment_details["amount"]
        
        booking_updates = {
            "payment_details": booking_obj.payment_details,
        }
        
        if is_full_refund:
            booking_updates["payment_status"] = PaymentStatus.REFUNDED
            booking_updates["status"] = BookingStatus.CANCELLED
        
        updated_booking = await update_booking(
            self.db,
            db_obj=booking_obj,
            obj_in=booking_updates
        )
        
        # Create refund transaction
        transaction = Transaction(
            amount=refund_amount,
            transaction_type=TransactionType.REFUND,
            description=f"Mock refund for booking {booking_obj.id}" + (f": {reason}" if reason else ""),
            date=datetime.utcnow().isoformat(),
            is_income=False,
            property_id=booking_obj.property_id,
            booking_id=booking_obj.id,
            external_id=refund_id,
            payment_details={
                "processor": PROCESSOR_MOCK,
                "payment_id": payment_id,
                "refund_id": refund_id,
                "is_full_refund": is_full_refund,
            }
        )
        
        self.db.add(transaction)
        await self.db.commit()
        
        return {
            "success": True,
            "booking_id": str(booking_obj.id),
            "payment_id": payment_id,
            "refund_id": refund_id,
            "amount": refund_amount,
            "currency": payment_details["currency"],
            "is_full_refund": is_full_refund,
            "status": "succeeded",
            "transaction_id": str(transaction.id),
        }
    
    async def process_payment_webhook(
        self, 
        processor: str,
        event_type: str,
        data: Dict[str, Any],
        signature: str = None,
    ) -> Dict[str, Any]:
        """
        Process webhook events from payment processors
        
        Args:
            processor: The payment processor (stripe, paypal, etc.)
            event_type: The type of event
            data: The event data
            signature: The webhook signature for verification
            
        Returns:
            Dict with processing result
        """
        try:
            if processor == PROCESSOR_STRIPE:
                return await self._process_stripe_webhook(event_type, data, signature)
            elif processor == PROCESSOR_PAYPAL:
                return await self._process_paypal_webhook(event_type, data)
            else:
                raise ValueError(f"Unsupported payment processor for webhooks: {processor}")
        except Exception as e:
            logger.error(f"Webhook processing error: {str(e)}")
            # Don't raise HTTP exceptions for webhooks, as they should always return 200
            # to avoid retries from the payment processor
            return {
                "success": False,
                "error": str(e),
            }
    
    async def _process_stripe_webhook(
        self,
        event_type: str,
        data: Dict[str, Any],
        signature: str,
    ) -> Dict[str, Any]:
        """Process Stripe webhook events"""
        # In production, verify the webhook signature and process the event
        # Mock implementation for development
        await asyncio.sleep(0.5)  # Simulate processing
        
        # For payment_intent.succeeded events, update the booking status
        if event_type == "payment_intent.succeeded":
            payment_intent = data.get("object", {})
            payment_intent_id = payment_intent.get("id")
            metadata = payment_intent.get("metadata", {})
            
            # Find the booking by payment ID
            booking_id = metadata.get("booking_id")
            if not booking_id:
                return {
                    "success": False,
                    "error": "No booking ID in payment intent metadata",
                }
            
            # Get the booking
            booking_obj = await get_booking(self.db, id=booking_id)
            if not booking_obj:
                return {
                    "success": False,
                    "error": f"Booking {booking_id} not found",
                }
            
            # Check if this payment has already been processed
            if (booking_obj.payment_status == PaymentStatus.PAID and 
                booking_obj.status == BookingStatus.CONFIRMED):
                return {
                    "success": True,
                    "message": "Payment already processed",
                    "booking_id": str(booking_id),
                }
            
            # Update booking status
            booking_updates = {
                "payment_status": PaymentStatus.PAID,
                "status": BookingStatus.CONFIRMED,
            }
            
            # Update payment details
            payment_details = booking_obj.payment_details or {}
            if "stripe" not in payment_details:
                payment_details["stripe"] = {}
            
            payment_details["stripe"]["status"] = "succeeded"
            payment_details["stripe"]["updated_at"] = datetime.utcnow().isoformat()
            booking_updates["payment_details"] = payment_details
            
            await update_booking(
                self.db,
                db_obj=booking_obj,
                obj_in=booking_updates
            )
            
            # Create transaction if it doesn't exist
            # In production, check if a transaction already exists for this payment
            transaction = Transaction(
                amount=payment_intent.get("amount", 0) / 100,  # Convert cents to dollars
                transaction_type=TransactionType.BOOKING_PAYMENT,
                description=f"Stripe payment for booking {booking_id}",
                date=datetime.utcnow().isoformat(),
                is_income=True,
                property_id=booking_obj.property_id,
                booking_id=booking_obj.id,
                external_id=payment_intent_id,
                payment_details={
                    "processor": PROCESSOR_STRIPE,
                    "payment_id": payment_intent_id,
                    "payment_method": payment_intent.get("payment_method_types", ["card"])[0],
                }
            )
            
            self.db.add(transaction)
            await self.db.commit()
            
            return {
                "success": True,
                "message": "Payment succeeded and booking confirmed",
                "booking_id": str(booking_id),
                "transaction_id": str(transaction.id),
            }
        
        # For charge.refunded events, update the booking status
        elif event_type == "charge.refunded":
            charge = data.get("object", {})
            payment_intent_id = charge.get("payment_intent")
            
            # Find bookings with this payment intent
            # In production, we would query by payment intent ID in payment details
            # For this mock implementation, this would require a more complex query
            
            # Process refund
            # This is a simplified version - in production, we would check if the
            # refund has already been processed and handle partial refunds correctly
            
            return {
                "success": True,
                "message": "Refund processed",
                "payment_intent_id": payment_intent_id,
            }
        
        # Other event types
        return {
            "success": True,
            "message": f"Event {event_type} received but no action required",
        }
    
    async def _process_paypal_webhook(
        self,
        event_type: str,
        data: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Process PayPal webhook events"""
        # In production, verify the webhook and process the event
        # Mock implementation for development
        await asyncio.sleep(0.5)  # Simulate processing
        
        if event_type == "PAYMENT.CAPTURE.COMPLETED":
            resource = data.get("resource", {})
            payment_id = resource.get("supplementary_data", {}).get("related_ids", {}).get("order_id")
            
            if not payment_id:
                return {
                    "success": False,
                    "error": "No payment ID in webhook data",
                }
            
            # For this mock implementation, we don't have a direct way to find the booking
            # In production, we would store the PayPal payment ID in the booking's payment details
            
            return {
                "success": True,
                "message": "Payment completed event received",
                "payment_id": payment_id,
            }
        
        # Other event types
        return {
            "success": True,
            "message": f"Event {event_type} received but no action required",
        }
    
    async def get_payment_methods(
        self, user_id: str, processor: str = None
    ) -> Dict[str, Any]:
        """
        Get saved payment methods for a user
        
        Args:
            user_id: The ID of the user
            processor: The payment processor to get methods for
            
        Returns:
            Dict with payment methods
        """
        processor = processor or self.default_processor
        
        # In production, query the payment processor for saved payment methods
        # Mock implementation for development
        await asyncio.sleep(0.5)  # Simulate API call
        
        if processor == PROCESSOR_STRIPE:
            # Mock Stripe payment methods
            return {
                "object": "list",
                "data": [
                    {
                        "id": f"pm_mock_{uuid.uuid4().hex}",
                        "type": "card",
                        "card": {
                            "brand": "visa",
                            "last4": "4242",
                            "exp_month": 12,
                            "exp_year": 2025,
                        },
                        "billing_details": {
                            "name": "John Doe",
                        },
                        "created": int(datetime.now().timestamp()),
                    }
                ],
                "has_more": False,
            }
        
        elif processor == PROCESSOR_PAYPAL:
            # Mock PayPal payment methods
            return {
                "payment_methods": [
                    {
                        "id": f"PAYMENTMETHOD-MOCK{uuid.uuid4().hex[:16].upper()}",
                        "type": "PAYPAL",
                        "email": "john.doe@example.com",
                        "is_primary": True,
                    }
                ]
            }
        
        elif processor == PROCESSOR_MOCK:
            # Mock payment methods for testing
            return {
                "payment_methods": [
                    {
                        "id": f"mock_payment_method_{uuid.uuid4().hex[:8]}",
                        "type": "card",
                        "last4": "0000",
                        "exp_date": "12/25",
                    }
                ]
            }
        
        else:
            raise ValueError(f"Unsupported payment processor: {processor}")
    
    async def create_payment_method(
        self,
        user_id: str,
        payment_method_data: Dict[str, Any],
        processor: str = None,
    ) -> Dict[str, Any]:
        """
        Create a new payment method for a user
        
        Args:
            user_id: The ID of the user
            payment_method_data: The payment method data
            processor: The payment processor to use
            
        Returns:
            Dict with the created payment method
        """
        processor = processor or self.default_processor
        
        # In production, call the payment processor API to create a payment method
        # Mock implementation for development
        await asyncio.sleep(1)  # Simulate API call
        
        if processor == PROCESSOR_STRIPE:
            # Mock Stripe payment method creation
            return {
                "id": f"pm_mock_{uuid.uuid4().hex}",
                "type": payment_method_data.get("type", "card"),
                "card": {
                    "brand": payment_method_data.get("card", {}).get("brand", "visa"),
                    "last4": payment_method_data.get("card", {}).get("last4", "4242"),
                    "exp_month": payment_method_data.get("card", {}).get("exp_month", 12),
                    "exp_year": payment_method_data.get("card", {}).get("exp_year", 2025),
                },
                "billing_details": {
                    "name": payment_method_data.get("billing_details", {}).get("name", "John Doe"),
                },
                "created": int(datetime.now().timestamp()),
            }
        
        elif processor == PROCESSOR_PAYPAL:
            # Mock PayPal payment method creation
            return {
                "id": f"PAYMENTMETHOD-MOCK{uuid.uuid4().hex[:16].upper()}",
                "type": "PAYPAL",
                "email": payment_method_data.get("email", "john.doe@example.com"),
                "is_primary": True,
            }
        
        elif processor == PROCESSOR_MOCK:
            # Mock payment method for testing
            return {
                "id": f"mock_payment_method_{uuid.uuid4().hex[:8]}",
                "type": payment_method_data.get("type", "card"),
                "last4": payment_method_data.get("last4", "0000"),
                "exp_date": payment_method_data.get("exp_date", "12/25"),
            }
        
        else:
            raise ValueError(f"Unsupported payment processor: {processor}")
    
    async def delete_payment_method(
        self,
        user_id: str,
        payment_method_id: str,
        processor: str = None,
    ) -> Dict[str, Any]:
        """
        Delete a payment method for a user
        
        Args:
            user_id: The ID of the user
            payment_method_id: The ID of the payment method to delete
            processor: The payment processor to use
            
        Returns:
            Dict with deletion result
        """
        processor = processor or self.default_processor
        
        # In production, call the payment processor API to delete a payment method
        # Mock implementation for development
        await asyncio.sleep(0.5)  # Simulate API call
        
        return {
            "success": True,
            "message": f"Payment method {payment_method_id} deleted",
            "deleted_at": datetime.utcnow().isoformat(),
        }