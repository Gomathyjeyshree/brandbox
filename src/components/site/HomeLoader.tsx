/** The six logo colours, clockwise from the top. */
const COLORS = ["#fec951", "#3fbfae", "#33a6a2", "#245d8b", "#ef4a40", "#f58342"];

/**
 * Opening screen: bars in the logo's colours that sweep away. Only on the first visit to the home page (HOME_LOADER_SCRIPT
 * marks it); it sits in the layout, which stays in place between pages, so it never plays again. Pure CSS: it does not wait for the page's scripts.
 */
export function HomeLoader() {
  return (
    <div className="home-loader pointer-events-none fixed inset-0 z-[150]" aria-hidden>
      {COLORS.map((c, i) => <div key={c} className="h-full flex-1 origin-top" style={{ background: c, animationDelay: `${250 + i * 80}ms` }} />)}
    </div>
  );
}

/** Runs in <head> before the first paint; takes its mark off when the last bar has gone. */
export const HOME_LOADER_SCRIPT = `try{if(location.pathname==="/"&&!sessionStorage.getItem("bb-opened")){document.documentElement.dataset.opening="";sessionStorage.setItem("bb-opened","1");document.addEventListener("animationend",function(e){if(e.target.matches(".home-loader>:last-child"))delete document.documentElement.dataset.opening})}}catch(e){}`;
