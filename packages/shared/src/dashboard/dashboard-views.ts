import { z } from 'zod';

export const dashboardSchema = z.object({
  stockValue: z.string().nullable(),
  openAlertCount: z.number().int(),
  outOfStockCount: z.number().int(),
});

export type Dashboard = z.infer<typeof dashboardSchema>;
