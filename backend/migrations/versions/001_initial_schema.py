"""Initial database schema

Revision ID: 001
Revises: 
Create Date: 2024-01-20 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create users table
    op.create_table('user',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('first_name', sa.String(), nullable=True),
        sa.Column('last_name', sa.String(), nullable=True),
        sa.Column('phone_number', sa.String(), nullable=True),
        sa.Column('profile_picture', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, default=True),
        sa.Column('is_superuser', sa.Boolean(), nullable=False, default=False),
    )
    op.create_index('ix_user_email', 'user', ['email'], unique=True)

    # Create property table
    op.create_table('property',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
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
        sa.Column('max_guests', sa.Integer(), nullable=False, default=1),
        sa.Column('size_sqft', sa.Float(), nullable=True),
        sa.Column('owner_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user.id'), nullable=False),
        sa.Column('amenities', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('images', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('main_image', sa.String(), nullable=True),
        sa.Column('base_price', sa.Float(), nullable=False),
        sa.Column('cleaning_fee', sa.Float(), nullable=True, default=0),
        sa.Column('security_deposit', sa.Float(), nullable=True, default=0),
        sa.Column('min_nights', sa.Integer(), nullable=False, default=1),
        sa.Column('max_nights', sa.Integer(), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('is_featured', sa.Boolean(), default=False),
        sa.Column('external_ids', postgresql.JSONB(), nullable=True),
    )
    op.create_index('ix_property_name', 'property', ['name'])

    # Create property managers association table
    op.create_table('property_managers',
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user.id'), primary_key=True),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), primary_key=True),
    )

    # Create unavailable dates table
    op.create_table('unavailabledate',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), nullable=False),
        sa.Column('date_from', sa.String(), nullable=False),
        sa.Column('date_to', sa.String(), nullable=False),
        sa.Column('reason', sa.String(), nullable=True),
    )

    # Create booking table
    op.create_table('booking',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user.id'), nullable=False),
        sa.Column('check_in_date', sa.String(), nullable=False),
        sa.Column('check_out_date', sa.String(), nullable=False),
        sa.Column('number_of_guests', sa.Integer(), nullable=False),
        sa.Column('status', sa.Enum('pending', 'confirmed', 'cancelled', 'completed', 'no_show', name='bookingstatus'), nullable=False),
        sa.Column('total_price', sa.Float(), nullable=False),
        sa.Column('payment_status', sa.Enum('pending', 'paid', 'partially_paid', 'refunded', 'failed', name='paymentstatus'), nullable=False),
        sa.Column('payment_details', postgresql.JSONB(), nullable=True),
        sa.Column('guest_name', sa.String(), nullable=False),
        sa.Column('guest_email', sa.String(), nullable=False),
        sa.Column('guest_phone', sa.String(), nullable=True),
        sa.Column('special_requests', sa.Text(), nullable=True),
        sa.Column('channel', sa.String(), nullable=True),
        sa.Column('external_id', sa.String(), nullable=True),
    )

    # Create investment table
    op.create_table('investment',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), nullable=False),
        sa.Column('investor_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user.id'), nullable=False),
        sa.Column('investment_type', sa.Enum('full_ownership', 'partial_ownership', 'loan', 'equity', 'other', name='investmenttype'), nullable=False),
        sa.Column('status', sa.Enum('active', 'pending', 'closed', 'cancelled', name='investmentstatus'), nullable=False),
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
        sa.Column('custom_data', postgresql.JSONB(), nullable=True),
    )

    # Create transaction table
    op.create_table('transaction',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('amount', sa.Float(), nullable=False),
        sa.Column('transaction_type', sa.Enum('booking_payment', 'refund', 'maintenance', 'cleaning', 'supplies', 'taxes', 'utilities', 'insurance', 'mortgage', 'commission', 'other', name='transactiontype'), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('date', sa.String(), nullable=False),
        sa.Column('reference', sa.String(), nullable=True),
        sa.Column('is_income', sa.Boolean(), default=True),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), nullable=True),
        sa.Column('booking_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('booking.id'), nullable=True),
        sa.Column('investment_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('investment.id'), nullable=True),
        sa.Column('external_id', sa.String(), nullable=True),
        sa.Column('payment_details', postgresql.JSONB(), nullable=True),
    )

    # Create financial report table
    op.create_table('financialreport',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('property_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('property.id'), nullable=True),
        sa.Column('period', sa.String(), nullable=False),
        sa.Column('start_date', sa.String(), nullable=False),
        sa.Column('end_date', sa.String(), nullable=False),
        sa.Column('total_revenue', sa.Float(), nullable=False, default=0),
        sa.Column('total_expenses', sa.Float(), nullable=False, default=0),
        sa.Column('net_income', sa.Float(), nullable=False, default=0),
        sa.Column('occupancy_rate', sa.Float(), nullable=True),
        sa.Column('average_daily_rate', sa.Float(), nullable=True),
        sa.Column('revenue_per_available_room', sa.Float(), nullable=True),
        sa.Column('revenue_breakdown', postgresql.JSONB(), nullable=True),
        sa.Column('expense_breakdown', postgresql.JSONB(), nullable=True),
        sa.Column('roi', sa.Float(), nullable=True),
        sa.Column('cash_on_cash_return', sa.Float(), nullable=True),
        sa.Column('cap_rate', sa.Float(), nullable=True),
        sa.Column('is_final', sa.Boolean(), default=False),
        sa.Column('notes', sa.Text(), nullable=True),
    )

    # Create owner table
    op.create_table('owner',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('created_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(), server_default=sa.text('now()'), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), sa.ForeignKey('user.id'), nullable=False, unique=True),
        sa.Column('company_name', sa.String(), nullable=True),
        sa.Column('tax_id', sa.String(), nullable=True),
        sa.Column('primary_address', sa.String(), nullable=True),
        sa.Column('city', sa.String(), nullable=True),
        sa.Column('state', sa.String(), nullable=True),
        sa.Column('country', sa.String(), nullable=True),
        sa.Column('zip_code', sa.String(), nullable=True),
        sa.Column('bank_details', postgresql.JSONB(), nullable=True),
        sa.Column('preferred_communication', sa.String(), nullable=True),
        sa.Column('notification_preferences', postgresql.JSONB(), nullable=True),
        sa.Column('documents', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('has_signed_agreement', sa.Boolean(), default=False),
        sa.Column('agreement_date', sa.String(), nullable=True),
        sa.Column('payment_schedule', sa.String(), nullable=True),
        sa.Column('commission_rate', sa.Float(), nullable=True),
    )

    # Create updated_at trigger function
    op.execute("""
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $$ language 'plpgsql';
    """)

    # Create triggers for all tables
    tables = ['user', 'property', 'unavailabledate', 'booking', 'investment', 'transaction', 'financialreport', 'owner']
    for table in tables:
        op.execute(f"""
            CREATE TRIGGER update_{table}_updated_at
            BEFORE UPDATE ON {table}
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
        """)


def downgrade() -> None:
    # Drop triggers
    tables = ['user', 'property', 'unavailabledate', 'booking', 'investment', 'transaction', 'financialreport', 'owner']
    for table in tables:
        op.execute(f"DROP TRIGGER IF EXISTS update_{table}_updated_at ON {table};")
    
    # Drop function
    op.execute("DROP FUNCTION IF EXISTS update_updated_at_column();")
    
    # Drop tables in reverse order
    op.drop_table('owner')
    op.drop_table('financialreport')
    op.drop_table('transaction')
    op.drop_table('investment')
    op.drop_table('booking')
    op.drop_table('unavailabledate')
    op.drop_table('property_managers')
    op.drop_table('property')
    op.drop_table('user')
    
    # Drop enums
    op.execute("DROP TYPE IF EXISTS bookingstatus CASCADE;")
    op.execute("DROP TYPE IF EXISTS paymentstatus CASCADE;")
    op.execute("DROP TYPE IF EXISTS investmenttype CASCADE;")
    op.execute("DROP TYPE IF EXISTS investmentstatus CASCADE;")
    op.execute("DROP TYPE IF EXISTS transactiontype CASCADE;")