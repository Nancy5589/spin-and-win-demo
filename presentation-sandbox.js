// Presentation sandbox: never calls the live rewards API.
(()=>{
const wheel=[{name:'20% off',weight:15,lines:['20%','OFF']},{name:'Nail art / design',weight:20,lines:['NAIL ART','/ DESIGN']},{name:'Hair trimming',weight:10,lines:['HAIR','TRIMMING']},{name:'Blow dry',weight:10,lines:['BLOW','DRY']},{name:'15-minute hand & foot massage',weight:20,lines:['15 MIN HAND','& FOOT','MASSAGE']},{name:'Natural hair mask',weight:10,lines:['NATURAL','HAIR MASK']},{name:'Scalp scrub',weight:10,lines:['SCALP','SCRUB']},{name:'Nailash mystery card',weight:5,lines:['NAILASH','MYSTERY CARD']}],gifts=[{name:'Milkshake Booster',weight:10},{name:'Classic Manicure',weight:15},{name:'Classic Pedicure',weight:15},{name:'Hair Wavy',weight:10},{name:'Dr. Scalp Detox',weight:10},{name:'Spa Manicure',weight:10},{name:'Spa Pedicure',weight:10},{name:'Fusio - Dose',weight:10},{name:'25% Off',weight:10}],key='nailash-presentation-records-v1';
const names=['Sara','Maya','Layla','Noor','Emma','Amira','Sofia','Hana','Lina','Yasmin','Olivia','Mariam'];
const seeds=Array.from({length:32},(_,i)=>{const prize=i%8,gift=prize===7?i%9:null,date=new Date(Date.now()-(32-i)*3600000).toISOString();return {token:'DEMO-'+String(i+1).padStart(4,'0'),name:names[i%12]+' (sample)',created_at:date,spun_at:date,prize,gift,card:gift===null?null:i%9,redeemed_at:i%3===0?date:null,prizeName:wheel[prize].name,giftName:gift===null?null:gifts[gift].name}});
let rows;try{rows=JSON.parse(localStorage.getItem(key))||seeds}catch{rows=seeds}let entry=null;
function save(){try{localStorage.setItem(key,JSON.stringify(rows))}catch{}}
function pick(items){let r=Math.random()*100;return items.findIndex(p=>(r-=p.weight)<0)}
window.fetch=async(input,options={})=>{const path=String(input).split('/api/')[1]||'';let b={};try{b=JSON.parse(options.body||'{}')}catch{}let value;
if(path==='register'){entry={token:'DEMO-'+crypto.randomUUID().slice(0,8),name:b.name||'Demo guest',created_at:new Date().toISOString(),prize:null,gift:null,card:null,redeemed_at:null};value={token:entry.token}}
else if(path==='spin'){entry=entry||{token:b.token,name:b.name||'Demo guest',created_at:new Date().toISOString(),gift:null,card:null,redeemed_at:null};entry.prize=pick(wheel);entry.prizeName=wheel[entry.prize].name;entry.spun_at=new Date().toISOString();rows.unshift({...entry});save();value=entry}
else if(path==='gift'){const r=rows.find(x=>x.token===b.token);if(r&&r.gift===null){r.gift=pick(gifts);r.card=b.card;r.giftName=gifts[r.gift].name;save()}value=r}
else if(path==='admin/visits'){const spun=rows.filter(r=>r.prize!==null);value={rows,wheel,gifts,stats:{issued:rows.length,spins:spun.length,mystery:spun.filter(r=>r.prize===7).length,redeemed:rows.filter(r=>r.redeemed_at).length},distribution:spun.map(r=>({prize:r.prize,gift:r.gift,count:1}))}}
else if(path==='admin/redeem'){const r=rows.find(x=>x.token===b.token);if(r)r.redeemed_at=new Date().toISOString();save();value={ok:true}}
else if(path.startsWith('visit?')){value=rows.find(x=>x.token===new URLSearchParams(path.split('?')[1]).get('token'))||{prize:null}}
else return Response.json({error:'Unavailable in presentation mode'},{status:400});
return Response.json(value||{});
};
})();
