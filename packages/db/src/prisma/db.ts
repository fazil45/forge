import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d';
import contractJson from './contract.json' with { type: 'json' };
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

export const contract = contractFromJson<Contract>(contractJson);

console.log(process.env.DATABASE_URL)

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});