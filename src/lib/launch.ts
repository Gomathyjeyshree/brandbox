/** Opening of the public site. Until then visitors on the real domain get the countdown; the host's own address shows the site for checking. */
export const LAUNCH_AT = Date.parse("2027-01-02T08:00:00+05:30");

/** Host names (Host, X-Forwarded-Host) of the request. */
export function beforeLaunch(hosts: (string | null)[], now = Date.now()) {
  if (now >= LAUNCH_AT) return false;
  return !hosts.some((h) => h && /(^|\.)(airoapp\.ai|localhost)(:\d+)?$/i.test(h.trim()));
}

/** The page counts from the server's clock, so a wrong clock on the visitor's device does not matter. */
export function countdownPage(now = Date.now()) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brandbox Ads &amp; Events | Launching soon</title>
<meta name="description" content="The new Brandbox Ads &amp; Events website opens on Saturday, 2 January at 8:00 am IST.">
<meta name="theme-color" content="#000c0b">
<style>
*{box-sizing:border-box;margin:0}
body{min-height:100svh;display:grid;place-items:center;padding:40px 20px;background:#000c0b;color:#fffdf5;font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;text-align:center}
main{width:100%;max-width:760px}
img{width:240px;max-width:70%;height:auto}
h1{margin:52px 0 12px;font-size:clamp(32px,7vw,56px);line-height:1.1;font-weight:700}
p{color:#b4c2bf;font-size:17px}
.clock{display:grid;grid-template-columns:repeat(4,1fr);margin:48px 0;border:solid #1d2a28;border-width:1px 0}
.clock div{padding:28px 4px 22px;color:#b4c2bf;font-size:14px}
.clock div+div{border-left:1px solid #1d2a28}
.clock b{display:block;margin-bottom:8px;color:#fffdf5;font-size:clamp(38px,10vw,72px);line-height:1;font-variant-numeric:tabular-nums}
a{color:inherit;text-underline-offset:5px}
</style>
</head>
<body>
<main>
<img src="/brand/brandbox-logo-light.png" width="1283" height="299" alt="Brandbox">
<h1>Our new website opens soon</h1>
<p>Saturday, 2 January at 8:00 am IST</p>
<div class="clock" role="timer"><div><b id="d">00</b>Days</div><div><b id="h">00</b>Hours</div><div><b id="m">00</b>Minutes</div><div><b id="s">00</b>Seconds</div></div>
<a href="mailto:contactus@brandboxadsandevents.com">contactus@brandboxadsandevents.com</a>
</main>
<script>
(function(){
var end=Date.now()+${Math.max(0, LAUNCH_AT - now)},done=false;
function put(id,n){document.getElementById(id).textContent=String(n).padStart(2,"0")}
function tick(){
var s=Math.max(0,Math.ceil((end-Date.now())/1000));
put("d",Math.floor(s/86400));put("h",Math.floor(s/3600)%24);put("m",Math.floor(s/60)%60);put("s",s%60);
if(!s&&!done){done=true;setTimeout(function(){location.reload()},1000+Math.random()*2000)}
}
tick();setInterval(tick,500);
addEventListener("pageshow",function(e){if(e.persisted)location.reload()});
})();
</script>
</body>
</html>`;
}
