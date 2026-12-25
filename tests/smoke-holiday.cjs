async function check(script,data) {
  const make=async(input,fail=false)=>{
    const elements=new Map(), doc={documentElement:{},querySelectorAll:()=>[],getElementById:id=>{
      if(!elements.has(id))elements.set(id,{addEventListener(type,fn){this[type]=fn}});
      return elements.get(id);}};
    let now=Date.parse('2026-12-23T21:42:58+04:00'), interval;
    class Clock extends Date {constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
    new Function('document','localStorage','fetch','setInterval','Date','console',script)
      (doc,{getItem:()=>null,setItem:()=>{}},async()=>({ok:!fail,json:async()=>input}),
       fn=>interval=fn,Clock,{warn:()=>{}});
    await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();
    return {get:id=>doc.getElementById(id),dir:()=>doc.documentElement.dir,
      move:s=>{now=Date.parse(s);interval()}, count:()=>((doc.getElementById('list').innerHTML||'').match(/<span class="tag /g)||[]).length};
  };
  const passed=[];
  const ok=(condition,label)=>{if(!condition)throw new Error(label);passed.push(label)};
  const h=data.holidays;
  ok(h.length===8&&new Set(h.map(x=>x.start)).size===8&&h.every(x=>x.start.endsWith('00:00:00+04:00')&&x.end.endsWith('23:59:59.999+04:00')),'8 distinct entries, Muscat day bounds');
  ok(h.reduce((n,x)=>n+Math.round((Date.parse(x.end)+1-Date.parse(x.start))/86400000),0)===16,'16 announced public-holiday dates, not weekends');
  const p=await make(data);
  ok(p.count()===8&&p.dir()==='rtl'&&p.get('nextName').textContent.includes('١٤٤٨'),'Arabic RTL first holiday and eight cards');
  p.get('langBtn').click();
  ok(p.dir()==='ltr'&&p.get('updated').textContent==='Last updated: 2026-12-23'&&p.get('nextName').textContent.includes('1448')&&p.get('list').innerHTML.includes('Announced'),'English LTR translation, updated label and Eid status');
  p.move('2027-01-13T23:59:59.999+04:00');
  ok(p.count()===8&&p.get('nextName').textContent.includes('1448'),'January 13 remains through last millisecond');
  p.move('2027-01-14T00:00:00+04:00');
  ok(p.count()===7&&p.get('nextName').textContent.includes('Accession'),'hero and list advance at Muscat midnight');
  p.move('2027-01-15T00:00:00+04:00');
  ok(p.count()===6&&p.get('nextName').textContent.includes('Fitr'),'next published holiday after January is Eid, not weekend');
  p.move('2027-11-25T12:00:00+04:00');
  ok(p.count()===2&&p.get('nextName').textContent.includes('National'),'two-day holiday remains active on day two');
  p.move('2027-11-26T00:00:00+04:00');
  ok(p.count()===1&&p.get('nextName').textContent.includes('1449'),'second Isra and Mi’raj remains distinct');
  p.move('2027-12-27T00:00:00+04:00');
  ok(p.count()===0&&p.get('nextName').textContent==='No upcoming occasions'&&p.get('days').textContent==='0','end-of-list state clears countdown and list');
  const f=await make(data,true);
  ok(f.get('nextName').textContent.includes('تعذّر')&&f.count()===0,'failed fetch is distinct from empty calendar');
  const malformed=await make({holidays:{}});
  ok(malformed.get('nextName').textContent.includes('تعذّر'),'bad JSON shape also raises availability state');
  const cross=await make({...data,holidays:[{...h[0],end:'2027-01-15T23:59:59.999+04:00'},h[1]]});
  cross.move('2027-01-15T00:00:00+04:00');
  ok(cross.count()===1&&cross.get('nextName').textContent.includes('١٤٤٨'),'later overlapping row expires even if hero unchanged');
  return passed;
}
const fs = require('node:fs');
const html = fs.readFileSync('index.html','utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const data = JSON.parse(fs.readFileSync('data/holidays.json','utf8'));
check(script,data).then(passed=>console.log(passed.join('\n'))).catch(error=>{console.error(error);process.exitCode=1});
