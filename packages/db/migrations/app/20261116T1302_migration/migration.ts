#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/8bc69b92cb0b89f1e0d85e9b2aa677f30743918d076a5e7b6eb5f225503038a9/contract';
import startContract from '../../snapshots/8bc69b92cb0b89f1e0d85e9b2aa677f30743918d076a5e7b6eb5f225503038a9/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/98a7bd8558bced8f070c12dda3e566723b8603e838e7660b0ffe09dd355033fd/contract';
import endContract from '../../snapshots/98a7bd8558bced8f070c12dda3e566723b8603e838e7660b0ffe09dd355033fd/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'password',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
