
"""add roles and user profile fields"""

from alembic import op
import sqlalchemy as sa


revision = "8338f9edcbd1"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create admin role
    op.execute(
        "INSERT INTO roles (name) VALUES ('admin') "
        "ON CONFLICT (name) DO NOTHING"
    )

    # Add nullable columns first to preserve existing users
    op.add_column("users", sa.Column("name", sa.String(), nullable=True))
    op.add_column("users", sa.Column("role_id", sa.Integer(), nullable=True))

    # Backfill existing admin user
    op.execute("""
        UPDATE users
        SET name = 'Admin',
            role_id = (SELECT id FROM roles WHERE name = 'admin')
        WHERE name IS NULL OR role_id IS NULL
    """)

    # Enforce required fields
    op.alter_column("users", "name", nullable=False)
    op.alter_column("users", "role_id", nullable=False)

    op.create_foreign_key(
        "fk_users_role_id_roles",
        "users",
        "roles",
        ["role_id"],
        ["id"],
    )


def downgrade() -> None:
    op.drop_constraint("fk_users_role_id_roles", "users", type_="foreignkey")
    op.drop_column("users", "role_id")
    op.drop_column("users", "name")
    op.execute("DELETE FROM roles WHERE name = 'admin'")
