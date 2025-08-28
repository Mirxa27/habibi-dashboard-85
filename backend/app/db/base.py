# Import all the models, so that Base has them before being
# imported by Alembic
from app.db.base_class import Base  # noqa
from app.models.user import User  # noqa
from app.models.property import Property  # noqa
from app.models.booking import Booking  # noqa
from app.models.financial import Transaction, FinancialReport  # noqa
from app.models.owner import Owner  # noqa
from app.models.investment import Investment  # noqa
from app.models.app_config import AppConfig  # noqa