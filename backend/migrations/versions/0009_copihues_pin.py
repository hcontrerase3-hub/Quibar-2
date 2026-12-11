"""Agrega el pin de la ficha de Google Maps del vivero Copihues de Rucalhue."""

from alembic import op
import sqlalchemy as sa

revision = "0009_copihues_pin"
down_revision = "0008_copihues_address"
branch_labels = depends_on = None

PIN = {
    "public_id": "angostura-15243-copihues-de-rucalhue",
    "latitude": -37.7053686,
    "longitude": -71.9308907,
    "source": "Google Maps · Vivero Copihues de Rucalhue",
}


def upgrade():
    op.get_bind().execute(sa.text("""
        UPDATE comercio
        SET latitud = :latitude, longitud = :longitude,
            location_source = :source, location_verified = 1
        WHERE public_id = :public_id AND demo = 0 AND location_verified = 0
          AND latitud IS NULL AND longitud IS NULL
    """), PIN)


def downgrade():
    op.get_bind().execute(sa.text("""
        UPDATE comercio
        SET latitud = NULL, longitud = NULL, location_source = '', location_verified = 0
        WHERE public_id = :public_id AND demo = 0
          AND latitud = :latitude AND longitud = :longitude AND location_source = :source
    """), PIN)
