"""Retira pines de referencia asignados como coordenadas de comercios."""

from alembic import op
import sqlalchemy as sa

revision = "0007_review_imported_locations"
down_revision = "0006_analytics_telemetry"
branch_labels = depends_on = None

# Se compara la ubicación importada para conservar correcciones hechas en el panel.
OLD_LOCATIONS = (
    ('angostura-13044-cerveceria-huequecura', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15227-residencial-el-rancho', -37.7049551, -71.8453502, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-9843-cabana-del-cordero', -37.6840794, -72.0047347, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13368-caviahue-turismo', -37.6840794, -72.0047347, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15243-copihues-de-rucalhue', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-12826-sare-banquetes', -37.6840794, -72.0047347, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13118-andes-biobio', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13243-cabana-las-lagunas', -37.896187, -71.618017, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15195-restaurante-y-parrillada-los-robles', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-9879-abejas-sin-fronteras', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15217-belamiel', -37.6703595, -72.0183915, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13338-camping-parque-familiar-lo-nieve', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-12954-donde-cutino-foodtruck', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13148-el-correntino', -37.6643902, -72.0245951, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15197-fritma-restaurant', -37.6701641, -72.0185637, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15238-nintai-sushi', -37.6701641, -72.0185637, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-13829-parque-la-herradura', -37.6701641, -72.0185637, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15232-sushiviche', -37.6701641, -72.0185637, 'angosturadelbiobio.cl · Google Maps'),
    ('angostura-15202-turismo-rumbo-sur', -37.6703687, -72.0199151, 'angosturadelbiobio.cl · Google Maps'),
)


def upgrade():
    bind = op.get_bind()
    for public_id, latitude, longitude, source in OLD_LOCATIONS:
        bind.execute(
            sa.text("""
                UPDATE comercio
                SET location_verified = 0, latitud = NULL, longitud = NULL,
                    location_source = '',
                    direccion_texto = CASE
                      WHEN public_id = 'angostura-13829-parque-la-herradura'
                        AND direccion_texto = 'Ruta Q61, KM 41, sector La Herradura, Sta Barbara.'
                      THEN 'Ruta Q-61-R, km 41, lote 2A, sector Los Mayos, Santa Bárbara'
                      ELSE direccion_texto END
                WHERE public_id = :public_id AND demo = 0
                  AND ABS(latitud - :latitude) < 0.0000001
                  AND ABS(longitud - :longitude) < 0.0000001
                  AND location_source = :source
            """),
            dict(public_id=public_id, latitude=latitude, longitude=longitude, source=source),
        )


def downgrade():
    raise RuntimeError("Restaurar pines incorrectos requiere un respaldo previo")
