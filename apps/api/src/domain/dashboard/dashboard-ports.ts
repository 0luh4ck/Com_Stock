export interface DashboardFigures {
  readonly stockValue: string;
  readonly openAlertCount: number;
  readonly outOfStockCount: number;
}

export interface DashboardStore {
  figures(): Promise<DashboardFigures>;
}
