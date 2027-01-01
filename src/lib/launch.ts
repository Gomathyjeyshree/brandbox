/**
 * Launch gate. Until LAUNCH_AT, every public page shows the countdown below (see src/proxy.ts).
 * At that moment the site opens by itself: no deploy, restart or cron job is needed.
 * Override with the LAUNCH_AT environment variable (ISO date with offset), e.g. a past date to open early.
 */
const DEFAULT_LAUNCH_AT = "2027-01-02T08:00:00+05:30";

export function launchTime(): number {
  const t = Date.parse(process.env.LAUNCH_AT || DEFAULT_LAUNCH_AT);
  return Number.isNaN(t) ? Date.parse(DEFAULT_LAUNCH_AT) : t;
}

/** Self-contained page: no database, fonts or scripts to load, and never cached by browsers or the CDN. */
export function countdownResponse(launchAt: number, now = Date.now()): Response {
  const when = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).format(launchAt);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#020d0d">
<title>Brandbox Ads &amp; Events | Launching soon</title>
<link rel="icon" href="/brand/brandbox-mark.png">
<style>
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:32px 20px;background:#020d0d;color:#fcfaf4;font-family:"Plus Jakarta Sans",Inter,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{width:100%;max-width:760px}
img{width:min(240px,60vw);height:auto;margin:0 auto 48px;display:block}
h1{font-size:clamp(2rem,6vw,3.5rem);line-height:1.1;letter-spacing:-.02em;font-weight:700;text-wrap:balance}
.when{margin-top:16px;font-size:1.0625rem;color:#b9c6c4}
.clock{display:grid;grid-template-columns:repeat(4,1fr);margin:48px 0;border-block:1px solid #ffffff26}
.clock div{padding:24px 4px}
.clock div+div{border-left:1px solid #ffffff26}
.clock b{display:block;font-size:clamp(2rem,10vw,4.5rem);line-height:1;font-weight:700;font-variant-numeric:tabular-nums}
.clock span{display:block;margin-top:12px;font-size:.875rem;color:#b9c6c4}
a{color:inherit;text-underline-offset:4px}
</style>
</head>
<body>
<main>
<img src="/brand/brandbox-logo-light.png" alt="Brandbox Ads &amp; Events">
<h1>Our new website opens soon</h1>
<p class="when">${when} IST</p>
<div class="clock" role="timer" aria-label="Time left until launch">
<div><b id="d">--</b><span>Days</span></div><div><b id="h">--</b><span>Hours</span></div><div><b id="m">--</b><span>Minutes</span></div><div><b id="s">--</b><span>Seconds</span></div>
</div>
<p><a href="mailto:contactus@brandboxadsandevents.com">contactus@brandboxadsandevents.com</a></p>
</main>
<script>
(function(){
  // Count from the server's clock, so a wrong clock on the visitor's device doesn't matter.
  var left=${Math.max(0, launchAt - now)},start=performance.now(),opened=false;
  function set(id,n){document.getElementById(id).textContent=String(n).padStart(2,"0")}
  function tick(){
    var s=Math.max(0,Math.ceil((left-(performance.now()-start))/1000));
    set("d",Math.floor(s/86400));set("h",Math.floor(s/3600)%24);set("m",Math.floor(s/60)%60);set("s",s%60);
    if(s===0&&!opened){opened=true;setTimeout(function(){location.reload()},1000+Math.random()*2000)}
  }
  tick();setInterval(tick,250);
  // Timers pause while a phone sleeps: reload on return to get the right time, or the live site.
  var hidden=0;
  document.addEventListener("visibilitychange",function(){if(document.hidden)hidden=Date.now();else if(hidden&&Date.now()-hidden>30000)location.reload()});
})();
</script>
</body>
</html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
      "CDN-Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
