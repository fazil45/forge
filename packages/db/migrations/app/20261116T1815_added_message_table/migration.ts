#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/d2f5ef4d11e9d84522781eb144aa7426a2942ea90211a2768461db5da55d98ce/contract';
import startContract from '../../snapshots/d2f5ef4d11e9d84522781eb144aa7426a2942ea90211a2768461db5da55d98ce/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d35a8a00b651b3b37e4ba87fbc30c70f150cd29fa1e5372958dbd77e089bf350/contract';
import endContract from '../../snapshots/d35a8a00b651b3b37e4ba87fbc30c70f150cd29fa1e5372958dbd77e089bf350/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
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
        table: 'Message',
        columns: [
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('projectId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Message_role_check_e8086ca8', sql`"role" IN ('USER', 'ASSISTANT')`),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_projectId_createdAt_idx_d2d6484f',
        columns: ['projectId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_projectId_idx_a96e4d92',
        columns: ['projectId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Message',
        foreignKey: {
          name: 'Message_projectId_fkey',
          columns: ['projectId'],
          references: { schema: 'public', table: 'Project', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
