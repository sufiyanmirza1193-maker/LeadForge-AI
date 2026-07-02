"""Initial schema migration including search_jobs and discovered_websites

Revision ID: 20260702_01
Revises: 
Create Date: 2026-07-02 14:10:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '20260702_01'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Search jobs table
    op.create_table(
        'search_jobs',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('user_id', sa.String(length=36), nullable=False),
        sa.Column('keyword', sa.String(length=255), nullable=False),
        sa.Column('location', sa.String(length=255), nullable=False),
        sa.Column('search_type', sa.String(length=50), nullable=False, server_default='business'),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='created'),
        sa.Column('progress', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('total_websites', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('processed_websites', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('failed_websites', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('finished_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_search_jobs_user_id'), 'search_jobs', ['user_id'], unique=False)
    op.create_index(op.f('ix_search_jobs_keyword'), 'search_jobs', ['keyword'], unique=False)
    op.create_index(op.f('ix_search_jobs_location'), 'search_jobs', ['location'], unique=False)
    op.create_index(op.f('ix_search_jobs_status'), 'search_jobs', ['status'], unique=False)

    # Discovered websites table
    op.create_table(
        'discovered_websites',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('search_job_id', sa.String(length=36), nullable=False),
        sa.Column('domain', sa.String(length=255), nullable=False),
        sa.Column('website_url', sa.String(length=500), nullable=False),
        sa.Column('source', sa.String(length=100), nullable=False, server_default='DuckDuckGo Provider'),
        sa.Column('status', sa.String(length=50), nullable=False, server_default='discovered'),
        sa.Column('attempts', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('last_processed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['search_job_id'], ['search_jobs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_discovered_websites_search_job_id'), 'discovered_websites', ['search_job_id'], unique=False)
    op.create_index(op.f('ix_discovered_websites_domain'), 'discovered_websites', ['domain'], unique=False)
    op.create_index(op.f('ix_discovered_websites_status'), 'discovered_websites', ['status'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_discovered_websites_status'), table_name='discovered_websites')
    op.drop_index(op.f('ix_discovered_websites_domain'), table_name='discovered_websites')
    op.drop_index(op.f('ix_discovered_websites_search_job_id'), table_name='discovered_websites')
    op.drop_table('discovered_websites')

    op.drop_index(op.f('ix_search_jobs_status'), table_name='search_jobs')
    op.drop_index(op.f('ix_search_jobs_location'), table_name='search_jobs')
    op.drop_index(op.f('ix_search_jobs_keyword'), table_name='search_jobs')
    op.drop_index(op.f('ix_search_jobs_user_id'), table_name='search_jobs')
    op.drop_table('search_jobs')
