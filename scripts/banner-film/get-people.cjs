// HERO=Male_Adult_10 node get-people.cjs <avatars,comma> <motions,comma>
const fs=require("fs"),{execFileSync}=require("child_process");const FF=process.env.FFMPEG||"ffmpeg";
(async()=>{const t=(await(await fetch("https://api.github.com/repos/microsoft/Microsoft-Rocketbox/git/trees/HEAD?recursive=1")).json()).tree.filter(x=>x.type==="blob").map(x=>x.path).filter(x=>x.startsWith("Assets/"));
const B="https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/";
const HERO=(process.env.HERO||"").split(",");const names=process.argv[2].split(",").filter(Boolean),an=(process.argv[3]||"").split(",").filter(Boolean);
const get=async(p,o)=>{if(fs.existsSync(o)&&fs.statSync(o).size>1000)return;for(let k=0;k<3;k++)try{const r=await fetch(B+encodeURI(p),{signal:AbortSignal.timeout(240000)});if(!r.ok)throw Error(r.status);fs.writeFileSync(o,Buffer.from(await r.arrayBuffer()));return}catch(e){if(k==2)console.log("FAIL",p,e.message)}};
const jobs=[];
for(const a of an){const p=t.find(x=>x.endsWith("/all_animations_max_motextr_static/"+a+".max.fbx"))||t.find(x=>x.endsWith("/"+a+".max.fbx"));if(!p){console.log("no",a);continue}jobs.push(()=>get(p,`assets/anim/${a}.fbx`))}
for(const n of names){const ps=t.filter(x=>x.includes("/"+n+"/"));const d=`assets/av/${n}`;fs.mkdirSync(d,{recursive:true});
 jobs.push(()=>get(ps.find(x=>x.endsWith(`/Export/${n}.fbx`)),`${d}/m.fbx`));
 for(const x of ps.filter(x=>/_color\.tga$/.test(x)||(HERO.includes(n)&&/_normal\.tga$/.test(x))))jobs.push(async()=>{const b=x.split("/").pop().replace(".tga","");const op=/opacity/.test(b);const out=`${d}/${b}.${op?"png":"jpg"}`;if(fs.existsSync(out))return;const tg=`assets/tga/${n}_${b}.tga`;await get(x,tg);const s=HERO.includes(n)?2048:1024;
  try{execFileSync(FF,["-y","-loglevel","error","-i",tg,"-vf",`scale=${s}:${s}`,...(op?[]:["-q:v","3"]),out]);fs.unlinkSync(tg)}catch(e){console.log("ff",x,e.message.slice(0,200))}})}
fs.mkdirSync("assets/anim",{recursive:true});fs.mkdirSync("assets/tga",{recursive:true});const w=async()=>{while(jobs.length)await jobs.shift()()};await Promise.all(Array.from({length:5},w));console.log("done")})()
