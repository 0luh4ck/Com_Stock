import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  readonly label: string;
  readonly value: string;
  readonly loading: boolean;
}

export function StatCard({ label, value, loading }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1">
        <span className="text-muted-foreground text-sm">{label}</span>
        <span className="font-mono text-2xl font-semibold tabular-nums">
          {loading ? '…' : value}
        </span>
      </CardContent>
    </Card>
  );
}
