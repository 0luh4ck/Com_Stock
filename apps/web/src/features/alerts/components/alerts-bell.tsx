import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useOpenAlerts } from '../api/alerts-api';

export function AlertsBell() {
  const { data } = useOpenAlerts();
  const count = data?.total ?? 0;
  return (
    <Button variant="ghost" size="icon" className="relative size-11 md:size-9" asChild>
      <Link to="/alertes" aria-label={`Alertes ouvertes : ${count}`}>
        <Bell strokeWidth={1.75} aria-hidden />
        {count > 0 && (
          <span className="bg-danger-text text-background absolute top-1 right-1 min-w-4 rounded-full px-1 font-mono text-[10px] leading-4">
            {count}
          </span>
        )}
      </Link>
    </Button>
  );
}
