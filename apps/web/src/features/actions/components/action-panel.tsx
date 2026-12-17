import { useCan } from '@/hooks/use-can';
import { PageSection } from '@/components/page-section';
import type { ActionSpec } from '../api/action-types';
import { ActionForm } from './action-form';

function ActionEntry({ spec }: { readonly spec: ActionSpec }) {
  const allowed = useCan(spec.permission);
  if (!allowed) return null;
  return (
    <PageSection id={`${spec.id}-title`} title={spec.title}>
      <ActionForm spec={spec} />
    </PageSection>
  );
}

export function ActionPanel({ actions }: { readonly actions: readonly ActionSpec[] }) {
  return (
    <div className="mt-6 flex flex-col gap-8">
      {actions.map((spec) => (
        <ActionEntry key={spec.id} spec={spec} />
      ))}
    </div>
  );
}
