#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/98a7bd8558bced8f070c12dda3e566723b8603e838e7660b0ffe09dd355033fd/contract';
import startContract from '../../snapshots/98a7bd8558bced8f070c12dda3e566723b8603e838e7660b0ffe09dd355033fd/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d2f5ef4d11e9d84522781eb144aa7426a2942ea90211a2768461db5da55d98ce/contract';
import endContract from '../../snapshots/d2f5ef4d11e9d84522781eb144aa7426a2942ea90211a2768461db5da55d98ce/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Project',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('files', 'json', {
            notNull: true,
            default: lit({}),
            codecRef: { codecId: 'pg/json@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('GENERATING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('template', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Project_status_check_8b8e26a3',
            sql`"status" IN ('GENERATING', 'DONE', 'FAILED')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_updatedAt_idx_8c508b31',
        columns: ['updatedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Project',
        foreignKey: {
          name: 'Project_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
