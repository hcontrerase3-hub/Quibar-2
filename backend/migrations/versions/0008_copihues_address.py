"""Actualiza la dirección publicada del vivero Copihues de Rucalhue."""

from alembic import op
import sqlalchemy as sa

revision = "0008_copihues_address"
down_revision = "0007_review_imported_locations"
branch_labels = depends_on = None

PREVIOUS_ADDRESS = 'Vaitea, parcela 9. Comuna de Quilaco.'
ADDRESS = 'Vaitea, Ruta Q-75, parcela N.º 9, km 30, Quilaco, Biobío'


def change_address(previous, updated):
    op.get_bind().execute(
        sa.text("""
            UPDATE comercio SET direccion_texto = :updated
            WHERE public_id = 'angostura-15243-copihues-de-rucalhue' AND demo = 0
              AND direccion_texto = :previous
        """),
        dict(previous=previous, updated=updated),
    )


def upgrade():
    change_address(PREVIOUS_ADDRESS, ADDRESS)


def downgrade():
    change_address(ADDRESS, PREVIOUS_ADDRESS)
