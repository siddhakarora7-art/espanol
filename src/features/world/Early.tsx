import { useState, type ReactNode } from 'react';
import { useCourse } from '../../app/hooks.ts';
import { Button } from '../../design/controls.tsx';
import { isWritten } from '../../services/lessons.ts';

/** Shows something at once if you've reached its day. Before that it says when it fits, and lets you in anyway. */
export function Early({ day, what, children, wrap }: { day: number; what: string; children: ReactNode; /** Goes around the notice, where the page needs it. */ wrap?: (notice: ReactNode) => ReactNode }) {
  const { status, reached } = useCourse();
  const [early, setEarly] = useState(false);
  if (status === 'loading') return null;
  if (early || status === 'failed' || reached(day)) return children;
  const notice = (
    <div className="border-l-4 border-accent pl-5">
      <p className="text-lead font-semibold">{what} opens with Day {Math.min(day, 120)}</p>
      <p className="mt-2 max-w-prose text-soft">
        By then you’ll know most of its words. {isWritten(day) ? '' : 'That lesson isn’t written yet, so '}{isWritten(day) ? 'You can open it now and lean on the translations.' : 'go ahead and lean on the translations.'}
      </p>
      <Button className="mt-5" onClick={() => setEarly(true)}>Open it early</Button>
    </div>
  );
  return wrap ? wrap(notice) : notice;
}
