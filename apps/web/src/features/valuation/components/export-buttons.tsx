import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { downloadFile } from '@/lib/api/download';

const FORMATS = [
  { format: 'pdf', label: 'Exporter en PDF' },
  { format: 'xlsx', label: 'Exporter en Excel' },
] as const;

async function exportValuation(format: string): Promise<void> {
  try {
    await downloadFile(`/documents/valuation?format=${format}`, `valuation.${format}`);
  } catch {
    toast.error('Export impossible');
  }
}

export function ExportButtons() {
  return (
    <div className="flex flex-wrap gap-3">
      {FORMATS.map(({ format, label }) => (
        <Button
          key={format}
          variant="outline"
          className="h-11 gap-2"
          onClick={() => void exportValuation(format)}
        >
          <Download strokeWidth={1.75} aria-hidden />
          {label}
        </Button>
      ))}
    </div>
  );
}
