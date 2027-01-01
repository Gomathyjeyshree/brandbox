/** Each new page fades in quickly. A template re-mounts on every navigation, which replays the animation. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
