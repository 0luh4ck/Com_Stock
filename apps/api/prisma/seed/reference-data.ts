import type { PrismaClient } from '../../src/infrastructure/database/prisma-client.js';

export async function seedCurrencies(prisma: PrismaClient, adminId: string): Promise<void> {
  const currencies = [
    { code: 'XOF', name: 'Franc CFA', decimals: 0, isReference: true },
    { code: 'EUR', name: 'Euro', decimals: 2, isReference: false },
    { code: 'USD', name: 'Dollar américain', decimals: 2, isReference: false },
  ];
  for (const currency of currencies) {
    await prisma.currency.upsert({ where: { code: currency.code }, update: {}, create: currency });
  }
  const effectiveFrom = new Date('2026-01-01T00:00:00Z');
  const rates = [
    { currencyCode: 'EUR', rate: '655.957' },
    { currencyCode: 'USD', rate: '600' },
  ];
  for (const { currencyCode, rate } of rates) {
    await prisma.exchangeRate.upsert({
      where: { currencyCode_effectiveFrom: { currencyCode, effectiveFrom } },
      update: {},
      create: { currencyCode, rate, effectiveFrom, createdById: adminId },
    });
  }
}

export async function seedSettings(prisma: PrismaClient): Promise<void> {
  const settings = [
    { key: 'valuation.method', value: 'PUMP' },
    { key: 'currency.reference', value: 'XOF' },
    { key: 'vat.rates', value: '0,18' },
  ];
  for (const setting of settings) {
    await prisma.setting.upsert({ where: { key: setting.key }, update: {}, create: setting });
  }
}

export async function seedUnits(prisma: PrismaClient): Promise<Record<string, string>> {
  const units = [
    { code: 'PCE', name: 'Pièce' },
    { code: 'CARTON', name: 'Carton' },
    { code: 'KG', name: 'Kilogramme' },
  ];
  const ids: Record<string, string> = {};
  for (const unit of units) {
    const saved = await prisma.unit.upsert({
      where: { code: unit.code },
      update: {},
      create: unit,
    });
    ids[unit.code] = saved.id;
  }
  return ids;
}
