import { Button, ButtonLink } from '../design/controls.tsx';
import { PageHeading } from '../design/Text.tsx';

export const NotFound = () => (
  <div className="column safe-x py-20">
    <PageHeading title="Page not found" className="text-head wide font-bold">There’s no page at this address</PageHeading>
    <p className="mt-4 mb-8 max-w-prose text-soft">The course has 120 days, numbered 1 to 120. Check the number in the address, or pick a day from the course.</p>
    <ButtonLink to="/course">Open the course</ButtonLink>
  </div>
);

export const Broken = () => (
  <div className="column safe-x py-20" data-phase="1">
    <PageHeading title="Something went wrong" className="text-head wide font-bold">This page didn’t load</PageHeading>
    <p className="mt-4 mb-8 max-w-prose text-soft">Your progress is still saved. Reload to try again. If you’re offline, connect first.</p>
    <Button onClick={() => location.reload()}>Reload</Button>
  </div>
);
