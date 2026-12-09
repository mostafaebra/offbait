"""Product (a style) -> Colorway (what a card shows) -> Variant (a size you can buy)."""
from datetime import datetime
from decimal import Decimal

from sqlalchemy import JSON, ForeignKey, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, utcnow


class Product(Base):
    __tablename__ = "products"
    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    name: Mapped[str] = mapped_column(String(160))
    category: Mapped[str] = mapped_column(String(60), index=True)
    description: Mapped[str] = mapped_column(Text)
    details: Mapped[list] = mapped_column(JSON, default=list)
    size_fit: Mapped[str] = mapped_column(Text, default="")
    care: Mapped[str] = mapped_column(Text, default="")
    size_chart: Mapped[dict | None] = mapped_column(JSON)   # {"M": {"chest": 60, ...}}
    price: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), index=True)
    is_published: Mapped[bool] = mapped_column(default=False, index=True)
    created_at: Mapped[datetime] = mapped_column(default=utcnow)
    colorways: Mapped[list["Colorway"]] = relationship(
        back_populates="product", order_by="Colorway.position", cascade="all, delete-orphan")


class Colorway(Base):
    __tablename__ = "colorways"
    __table_args__ = (UniqueConstraint("product_id", "slug"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"))
    slug: Mapped[str] = mapped_column(String(60))
    color_name: Mapped[str] = mapped_column(String(60), index=True)
    color_hex: Mapped[str] = mapped_column(String(7))
    # Base paths ("-450.webp" / "-900.webp" are added by the browser). "" = no photo yet.
    image_front: Mapped[str] = mapped_column(String(200), default="")
    image_back: Mapped[str] = mapped_column(String(200), default="")
    is_new: Mapped[bool] = mapped_column(default=False)
    position: Mapped[int] = mapped_column(default=0, index=True)
    product: Mapped[Product] = relationship(back_populates="colorways")
    variants: Mapped[list["Variant"]] = relationship(
        back_populates="colorway", order_by="Variant.position", cascade="all, delete-orphan")

    @property
    def is_complete(self) -> bool:
        """Has what the store needs to show it. (`variants` must be loaded.)"""
        return bool(self.image_front and self.variants)


class Variant(Base):
    __tablename__ = "variants"
    __table_args__ = (UniqueConstraint("colorway_id", "size"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    colorway_id: Mapped[int] = mapped_column(ForeignKey("colorways.id", ondelete="CASCADE"))
    size: Mapped[str] = mapped_column(String(8))
    stock: Mapped[int | None]          # None = stock isn't tracked
    position: Mapped[int] = mapped_column(default=0)
    colorway: Mapped[Colorway] = relationship(back_populates="variants")

    @property
    def available(self) -> bool:
        return self.stock is None or self.stock > 0
