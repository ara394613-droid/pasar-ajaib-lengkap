import { PRODUCTS } from "./market-data.js";

export const QUESTION_TYPES = [
  "multi_total","change","percent_discount","fixed_discount","compare_promos",
  "buy2get1","unit_price","weight_convert","volume_convert","length_convert",
  "profit_loss","target_price","rounding","multi_denomination","fraction_market","two_step"
];
const money = n => Math.round(n / 500) * 500;
const pick = a => a[Math.floor(Math.random()*a.length)];
const int = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const fmt = n => `Rp ${Math.round(n).toLocaleString("id-ID")}`;
const clean = s => String(s).replace(/\s+/g," ").trim();
const unique = a => [...new Set(a)];
function choices(answer, rng=int) {
  const deltas = [500,1000,1500,2000,2500,3000,5000];
  const vals = unique([answer, ...deltas.map(d=>answer+d), ...deltas.map(d=>Math.max(0,answer-d))]).filter(x=>x>=0);
  const out = [answer]; while(out.length<4){ const v=pick(vals); if(!out.includes(v)) out.push(v); }
  return out.sort(()=>Math.random()-.5);
}
function make(type, level) {
  const p=pick(PRODUCTS), q=level===0?int(1,3):level===1?int(2,6):int(3,9);
  let prompt, answer, explanation, unit="rupiah", meta={productId:p.id};
    switch(type){
    case "multi_total": { const a=pick(PRODUCTS),b=pick(PRODUCTS),c=pick(PRODUCTS); const qa=int(1,3),qb=int(1,3),qc=int(1,2); answer=qa*a.retailPrice+qb*b.retailPrice+qc*c.retailPrice; prompt=`Ibu membeli ${qa} ${a.unit} ${a.name}, ${qb} ${b.unit} ${b.name}, dan ${qc} ${c.unit} ${c.name}. Berapa total belanja?`; explanation=`(${qa} × ${fmt(a.retailPrice)}) + (${qb} × ${fmt(b.retailPrice)}) + (${qc} × ${fmt(c.retailPrice)}) = ${fmt(answer)}.`; break; }
    case "change": { const total=money(p.retailPrice*q), paid=Math.ceil(total/10000)*10000 || 10000; answer=paid-total; prompt=`Total belanja ${q} ${p.unit} ${p.name} adalah ${fmt(total)}. Pembeli membayar ${fmt(paid)}. Berapa kembaliannya?`; explanation=`Kembalian = uang dibayar − total = ${fmt(paid)} − ${fmt(total)} = ${fmt(answer)}.`; break; }
    case "percent_discount": { const rate=pick([10,20,25,50]); const base=money(p.retailPrice*q); const disc=base*rate/100; answer=base-disc; prompt=`Harga ${q} ${p.unit} ${p.name} ${fmt(base)} mendapat diskon ${rate}%. Berapa harga setelah diskon?`; explanation=`Diskon = ${rate}% × ${fmt(base)} = ${fmt(disc)}. Harga akhir = ${fmt(base)} − ${fmt(disc)} = ${fmt(answer)}.`; break; }
    case "fixed_discount": { const base=money(p.retailPrice*q), disc=Math.min(money(500*int(2,8)),base); answer=base-disc; prompt=`Harga ${q} ${p.unit} ${p.name} ${fmt(base)} dipotong ${fmt(disc)}. Berapa yang harus dibayar?`; explanation=`Harga setelah potongan = ${fmt(base)} − ${fmt(disc)} = ${fmt(answer)}.`; break; }
    case "compare_promos": { const base=money(p.retailPrice*q), d1=base*20/100, d2=Math.min(money(500*int(2,7)),Math.max(500,base-500)); answer=Math.min(base-d1,base-d2); const best=d1>=d2?"diskon 20%":"potongan rupiah"; prompt=`Untuk belanja ${fmt(base)}, Promo A diskon 20%, Promo B potongan ${fmt(d2)}. Berapa harga termurah?`; explanation=`Promo A: ${fmt(base-d1)}. Promo B: ${fmt(base-d2)}. Yang termurah adalah ${best}, yaitu ${fmt(answer)}.`; break; }
    case "buy2get1": { const sets=level===0?1:int(1,3); const paidQty=sets*2, totalQty=sets*3; answer=p.retailPrice*paidQty; prompt=`Promo ${p.name}: beli 2 gratis 1. Jika mengambil ${totalQty} ${p.unit}, berapa total bayar?`; explanation=`Setiap 3 barang, 2 dibayar dan 1 gratis. ${sets} paket berarti ${paidQty} dibayar: ${paidQty} × ${fmt(p.retailPrice)} = ${fmt(answer)}.`; break; }
    case "unit_price": { const pack=pick([2,3,4,5]); answer=p.retailPrice; prompt=`${pack} ${p.unit} ${p.name} harganya ${fmt(p.retailPrice*pack)}. Berapa harga per ${p.unit}?`; explanation=`Harga satuan = ${fmt(p.retailPrice*pack)} ÷ ${pack} = ${fmt(answer)}.`; break; }
    case "weight_convert": { const variant=int(0,2); if(variant===0){const kg=level===0?1:level===1?2.5:3.5;answer=kg*1000;unit="gram";prompt=`Pedagang menimbang ${String(kg).replace('.',',')} kg ${p.name}. Berapa gram beratnya?`;explanation=`1 kg = 1.000 gram, jadi ${kg} × 1.000 = ${answer.toLocaleString("id-ID")} gram.`;}else if(variant===1){const g=level===0?500:level===1?1500:2500;answer=g/1000;unit="kg";prompt=`Berat barang ${g.toLocaleString("id-ID")} gram. Berapa kilogram?`;explanation=`1.000 gram = 1 kg, jadi ${g.toLocaleString("id-ID")} ÷ 1.000 = ${String(answer).replace('.',',')} kg.`;}else{const ons=level===0?2:level===1?5:8;answer=ons*100;unit="gram";prompt=`Berat ikan ${ons} ons. Berapa gram?`;explanation=`1 ons = 100 gram, jadi ${ons} × 100 = ${answer} gram.`;} break; }
    case "volume_convert": { const l=level===0?1:level===1?1.5:2.5; answer=l*1000; unit="ml"; prompt=`Ada ${String(l).replace('.',',')} liter minyak. Berapa mililiter?`; explanation=`1 liter = 1.000 ml, jadi ${l} × 1.000 = ${answer.toLocaleString("id-ID")} ml.`; break; }
    case "length_convert": { const variant=int(0,2); if(variant===0){const cm=level===0?150:level===1?250:350;answer=cm/100;unit="meter";prompt=`Panjang kain ${cm} cm. Berapa meter panjang kain itu?`;explanation=`100 cm = 1 meter, jadi ${cm} ÷ 100 = ${String(answer).replace('.',',')} meter.`;}else if(variant===1){const m=level===0?2:level===1?5:8;answer=m*100;unit="cm";prompt=`Panjang pita ${m} meter. Berapa sentimeter?`;explanation=`1 meter = 100 cm, jadi ${m} × 100 = ${answer} cm.`;}else{const km=level===0?1:level===1?2:3;answer=km*1000;unit="meter";prompt=`Jarak pasar ${km} km. Berapa meter?`;explanation=`1 km = 1.000 meter, jadi ${km} × 1.000 = ${answer.toLocaleString("id-ID")} meter.`;} break; }
    case "profit_loss": { const cost=p.costPerUnit*q, gain=int(0,1)===0, unitSale=gain?p.retailPrice:Math.max(500,p.costPerUnit-500*int(1,3)), sale=unitSale*q; answer=Math.abs(sale-cost); meta.result=sale>=cost?"untung":"rugi"; prompt=`Pedagang membeli ${q} ${p.unit} ${p.name} seharga ${fmt(cost)} lalu menjual semuanya ${fmt(sale)}. Berapa ${meta.result}-nya?`; explanation=`${meta.result==='untung'?'Untung':'Rugi'} = selisih harga jual dan harga beli = ${fmt(answer)}.`; break; }
    case "target_price": { const cost=p.costPerUnit*q, profit=money(500*int(2,8)); answer=cost+profit; prompt=`Modal ${q} ${p.unit} ${p.name} adalah ${fmt(cost)}. Pedagang ingin untung ${fmt(profit)}. Berapa harga jual seluruhnya?`; explanation=`Harga jual = modal + untung = ${fmt(cost)} + ${fmt(profit)} = ${fmt(answer)}.`; break; }
    case "rounding": { const raw=p.retailPrice*q+int(1,9)*100; const base=level===0?1000:100; answer=Math.round(raw/base)*base; prompt=`Bulatkan harga ${fmt(raw)} ke ${base===1000?'ribuan':'ratusan'} terdekat.`; explanation=`${fmt(raw)} dibulatkan ke ${base===1000?'ribuan':'ratusan'} terdekat menjadi ${fmt(answer)}.`; break; }
    case "multi_denomination": { const total=money(p.retailPrice*q); const paid=Math.ceil(total/50000)*50000; answer=paid-total; prompt=`Belanja ${q} ${p.unit} ${p.name} totalnya ${fmt(total)}. Pembeli membayar dengan 1 lembar Rp 50.000${paid>50000?' dan uang tambahan':''} (total dibayar ${fmt(paid)}). Berapa kembalian?`; explanation=`Kembalian = ${fmt(paid)} − ${fmt(total)} = ${fmt(answer)}.`; break; }
    case "fraction_market": { const whole=money(p.retailPrice*2); answer=whole/2; prompt=`Harga ${p.name} adalah ${fmt(whole)} untuk 2 ${p.unit}. Berapa harga setengah dari jumlah tersebut?`; explanation=`Setengah berarti dibagi 2: ${fmt(whole)} ÷ 2 = ${fmt(answer)}.`; break; }
    default: { const base=money(p.retailPrice*q), rate=pick([10,20,25]); const discounted=base-base*rate/100; const paid=Math.ceil(discounted/10000)*10000; answer=paid-discounted; prompt=`Belanja ${q} ${p.unit} ${p.name} seharga ${fmt(base)} mendapat diskon ${rate}%. Jika membayar ${fmt(paid)}, berapa kembaliannya?`; explanation=`Diskon ${rate}% = ${fmt(base*rate/100)}. Total = ${fmt(discounted)}. Kembalian = ${fmt(paid)} − ${fmt(discounted)} = ${fmt(answer)}.`; type="two_step"; break; }
  }
  if (!Number.isFinite(answer) || answer<0) throw new Error(`Jawaban tidak valid: ${type}`);
  const opts=choices(answer);
  return {id:`${type}-${Math.random().toString(36).slice(2,12)}`,type,level,prompt,answer,unit,explanation,choices:opts,meta};
}
export function generateQuestion({day=1,difficulty="mudah",history=[]}={}) {
  const start={mudah:0,sedang:1,sulit:2}[difficulty]??0;
  const level=Math.min(2,start+Math.floor((day-1)/2));
  const seen=new Set(history);
  const available=QUESTION_TYPES.filter(t=>!seen.has(t));
  const type=pick(available.length?available:QUESTION_TYPES);
  const q=make(type,level);
  return q;
}
export function verifyQuestion(q) {
  if (!q || !QUESTION_TYPES.includes(q.type) || !Number.isFinite(q.answer) || q.answer<0) return false;
  if (q.choices && (q.choices.length!==4 || new Set(q.choices).size!==4 || !q.choices.includes(q.answer))) return false;
  return true;
}
export function parseNumericAnswer(v) {
  if (typeof v==="number") return Number.isFinite(v)?v:null;
  let s=clean(v).replace(/^Rp\s*/i,"").replace(/\s/g,"");
  if (s.includes(",")) s=s.replace(/\./g,"").replace(",",".");
  else if (/^\d{1,3}\.\d{1,2}$/.test(s)) { /* titik desimal untuk jawaban satuan */ }
  else s=s.replace(/\./g,"");
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n=Number(s); return Number.isFinite(n)?n:null;
}
export function evaluateAnswer(q, submitted) {
  const n=parseNumericAnswer(submitted);
  const ok=n!==null && Math.abs(n-q.answer)<0.000001;
  return {correct:ok, expected:q.answer, explanation:q.explanation};
}
export function calculateNetWorth({cash=0,stock={},startingCapital=100000}={}) {
  const stockValue=Object.entries(stock).reduce((sum,[id,qty])=>{const p=PRODUCTS.find(x=>x.id===id);return sum+(p?p.costPerUnit*Math.max(0,qty):0);},0);
  const wealth=cash+stockValue;
  return {cash,stockValue,wealth,netProfit:wealth-startingCapital};
}
export function formatRupiah(n){return fmt(n);}
