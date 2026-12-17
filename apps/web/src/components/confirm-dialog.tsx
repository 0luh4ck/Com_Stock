import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

function ConfirmFooter(props: Pick<ConfirmDialogProps, 'confirmLabel' | 'onConfirm' | 'onCancel'>) {
  return (
    <DialogFooter>
      <Button variant="outline" onClick={props.onCancel}>
        Annuler
      </Button>
      <Button variant="destructive" onClick={props.onConfirm}>
        {props.confirmLabel}
      </Button>
    </DialogFooter>
  );
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { open, title, description, ...footer } = props;
  return (
    <Dialog open={open} onOpenChange={props.onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ConfirmFooter {...footer} />
      </DialogContent>
    </Dialog>
  );
}
