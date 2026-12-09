import asyncio

from alembic import context

from app.core.database import Base, engine
# Every feature's models must be imported so migrations can see them.
from app.features.account import models as _account  # noqa: F401
from app.features.admin.auth import models as _admin  # noqa: F401
from app.features.auth import models as _auth  # noqa: F401
from app.features.catalog import models as _catalog  # noqa: F401
from app.features.contact import models as _contact  # noqa: F401
from app.features.orders import models as _orders  # noqa: F401


def run(connection) -> None:
    context.configure(connection=connection, target_metadata=Base.metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()


async def main() -> None:
    async with engine.connect() as connection:
        await connection.run_sync(run)
    await engine.dispose()


asyncio.run(main())
