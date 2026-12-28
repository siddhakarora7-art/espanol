import { Button, ButtonLink } from '../design/controls.tsx';
import { Sky, Words } from '../design/Sky.tsx';
import { fit, PageHeading } from '../design/Text.tsx';

const Lost = ({ title, name, es, text, children }: { title: string; name: string; es: string; text: string; children: React.ReactNode }) => (
  <Sky phase={1} clouds className="min-h-dvh">
    <div className="safe-x flex min-h-dvh flex-col items-center justify-center bg-[radial-gradient(58%_56%_at_50%_58%,rgb(8_18_76/.58),transparent)] pt-20 pb-28 text-center">
      <div className="@container w-full max-w-5xl [--most:5rem]" style={fit(title)}>
        <PageHeading title={name} className="voices voice-en"><Words text={title} /></PageHeading>
        <p lang="es" className="voices voice-es"><Words text={es} from={180} /></p>
      </div>
      <p className="mt-6 mb-8 max-w-prose text-lead [text-shadow:0_1px_18px_rgb(8_18_48/.8)]">{text}</p>
      {children}
    </div>
  </Sky>
);

export const NotFound = () => (
  <Lost name="Page not found" title="There’s no page at this address" es="Por aquí no es." text="The course has 120 days, numbered 1 to 120. Check the number in the address, or pick a day from the course.">
    <ButtonLink to="/course" look="field">Open the course</ButtonLink>
  </Lost>
);

export const Broken = () => (
  <Lost name="Something went wrong" title="This page didn’t load" es="Algo salió mal." text="Your progress is still saved. Reload to try again. If you’re offline, connect first.">
    <Button look="field" onClick={() => location.reload()}>Reload</Button>
  </Lost>
);
