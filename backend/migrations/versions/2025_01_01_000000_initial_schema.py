"""initial schema

Revision ID: initial_schema
Revises: 
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = 'initial_schema'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # NOTE: This manual migration assumes PostgreSQL
    op.execute("""
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    """)

    op.create_table('user',
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('first_name', sa.String(), nullable=True),
        sa.Column('last_name', sa.String(), nullable=True),
        sa.Column('phone_number', sa.String(), nullable=True),
        sa.Column('profile_picture', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('is_superuser', sa.Boolean(), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
    )

    op.create_table('owner',
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('company_name', sa.String(), nullable=True),
        sa.Column('tax_id', sa.String(), nullable=True),
        sa.Column('primary_address', sa.String(), nullable=True),
        sa.Column('city', sa.String(), nullable=True),
        sa.Column('state', sa.String(), nullable=True),
        sa.Column('country', sa.String(), nullable=True),
        sa.Column('zip_code', sa.String(), nullable=True),
        sa.Column('bank_details', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('preferred_communication', sa.String(), nullable=True),
        sa.Column('notification_preferences', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('documents', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('has_signed_agreement', sa.Boolean(), nullable=True),
        sa.Column('agreement_date', sa.String(), nullable=True),
        sa.Column('payment_schedule', sa.String(), nullable=True),
        sa.Column('commission_rate', sa.Float(), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], ),
        sa.UniqueConstraint('user_id')
    )

    op.create_table('property',
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('address', sa.String(), nullable=False),
        sa.Column('city', sa.String(), nullable=False),
        sa.Column('state', sa.String(), nullable=False),
        sa.Column('country', sa.String(), nullable=False),
        sa.Column('zip_code', sa.String(), nullable=False),
        sa.Column('property_type', sa.String(), nullable=False),
        sa.Column('bedrooms', sa.Integer(), nullable=False),
        sa.Column('bathrooms', sa.Integer(), nullable=False),
        sa.Column('max_guests', sa.Integer(), nullable=False),
        sa.Column('size_sqft', sa.Float(), nullable=True),
        sa.Column('owner_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('amenities', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('images', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('main_image', sa.String(), nullable=True),
        sa.Column('base_price', sa.Float(), nullable=False),
        sa.Column('cleaning_fee', sa.Float(), nullable=True),
        sa.Column('security_deposit', sa.Float(), nullable=True),
        sa.Column('min_nights', sa.Integer(), nullable=False),
        sa.Column('max_nights', sa.Integer(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('is_featured', sa.Boolean(), nullable=True),
        sa.Column('external_ids', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['owner_id'], ['user.id'], ),
    )

    op.create_table('booking',
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('check_in_date', sa.String(), nullable=False),
        sa.Column('check_out_date', sa.String(), nullable=False),
        sa.Column('number_of_guests', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('total_price', sa.Float(), nullable=False),
        sa.Column('payment_status', sa.String(length=32), nullable=False),
        sa.Column('payment_details', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('guest_name', sa.String(), nullable=False),
        sa.Column('guest_email', sa.String(), nullable=False),
        sa.Column('guest_phone', sa.String(), nullable=True),
        sa.Column('special_requests', sa.Text(), nullable=True),
        sa.Column('channel', sa.String(), nullable=True),
        sa.Column('external_id', sa.String(), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], ),
    )

    op.create_table('financialreport',
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('period', sa.String(), nullable=False),
        sa.Column('start_date', sa.String(), nullable=False),
        sa.Column('end_date', sa.String(), nullable=False),
        sa.Column('total_revenue', sa.Float(), nullable=False, server_default='0'),
        sa.Column('total_expenses', sa.Float(), nullable=False, server_default='0'),
        sa.Column('net_income', sa.Float(), nullable=False, server_default='0'),
        sa.Column('occupancy_rate', sa.Float(), nullable=True),
        sa.Column('average_daily_rate', sa.Float(), nullable=True),
        sa.Column('revenue_per_available_room', sa.Float(), nullable=True),
        sa.Column('revenue_breakdown', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('expense_breakdown', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('roi', sa.Float(), nullable=True),
        sa.Column('cash_on_cash_return', sa.Float(), nullable=True),
        sa.Column('cap_rate', sa.Float(), nullable=True),
        sa.Column('is_final', sa.Boolean(), nullable=True, server_default=sa.text('false')),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
    )

    op.create_table('investment',
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('investor_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('investment_type', sa.String(length=32), nullable=False),
        sa.Column('status', sa.String(length=32), nullable=False),
        sa.Column('amount', sa.Float(), nullable=False),
        sa.Column('ownership_percentage', sa.Float(), nullable=True),
        sa.Column('expected_return_rate', sa.Float(), nullable=True),
        sa.Column('start_date', sa.String(), nullable=False),
        sa.Column('end_date', sa.String(), nullable=True),
        sa.Column('terms', sa.Text(), nullable=True),
        sa.Column('payment_schedule', sa.String(), nullable=True),
        sa.Column('documents', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('actual_return', sa.Float(), nullable=True),
        sa.Column('roi', sa.Float(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('custom_data', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
        sa.ForeignKeyConstraint(['investor_id'], ['user.id'], ),
    )

    op.create_table('transaction',
        sa.Column('amount', sa.Float(), nullable=False),
        sa.Column('transaction_type', sa.String(length=32), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('date', sa.String(), nullable=False),
        sa.Column('reference', sa.String(), nullable=True),
        sa.Column('is_income', sa.Boolean(), nullable=True, server_default=sa.text('true')),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('booking_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('investment_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('external_id', sa.String(), nullable=True),
        sa.Column('payment_details', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
        sa.ForeignKeyConstraint(['booking_id'], ['booking.id'], ),
        sa.ForeignKeyConstraint(['investment_id'], ['investment.id'], ),
    )

    op.create_table('property_managers',
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.PrimaryKeyConstraint('user_id', 'property_id'),
        sa.ForeignKeyConstraint(['user_id'], ['user.id'], ),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
    )

    op.create_table('unavailabledate',
        sa.Column('property_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('date_from', sa.String(), nullable=False),
        sa.Column('date_to', sa.String(), nullable=False),
        sa.Column('reason', sa.String(), nullable=True),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['property_id'], ['property.id'], ),
    )

    op.create_table('appconfig',
        sa.Column('key', sa.String(), nullable=False, unique=True, index=True),
        sa.Column('data', postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('uuid_generate_v4()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
    )


def downgrade() -> None:
    for table in [
        'appconfig', 'unavailabledate', 'property_managers', 'transaction', 'investment',
        'financialreport', 'booking', 'property', 'owner', 'user'
    ]:
        op.execute(f'DROP TABLE IF EXISTS {table} CASCADE;')

