const COLS = ["rgb(var(--g-a6ec3b))", "rgb(var(--g-4fc08a))", "rgb(var(--g-0b7a6c))", "rgb(var(--g-07322d))", "rgb(var(--g-020d0d))"];

/**
 * Page transition: brand-colour panels sweep off the screen as each new page arrives.
 * Pure CSS (see .page-panel / .page-in in globals.css) so it never waits on hydration;
 * a template re-mounts on every navigation, which replays the animation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="page-panels pointer-events-none fixed inset-0 z-[150] flex" aria-hidden>
        {COLS.map((c, i) => (
          <div key={c} className="page-panel h-full flex-1 origin-top" style={{ background: `var(--sweep-${i}, ${c})`, animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
      <div className="page-in">{children}</div>
    </>
  );
}
