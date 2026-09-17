'use strict';
// A fixed upstream keeps this endpoint from becoming an arbitrary URL proxy.
const FEED = 'https://dailycollegian.com/feed/';
const decode = s => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const cp=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):parseInt(n,10);return cp>0&&cp<=0x10ffff?String.fromCodePoint(cp):'';}).replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[n]));
const plain = s => decode(s).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function field(block,tag){return block.match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','i'))?.[1] || '';}
function trustedURL(value,domain){try{const u=new URL(decode(value));return u.protocol==='https:'&&u.hostname===domain?u.href:'';}catch{return '';}}
function parseFeed(xml){
 return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].slice(0,6).map(match=>{
  const item=match[1],url=trustedURL(field(item,'link'),'dailycollegian.com'),title=plain(field(item,'title')).slice(0,250),date=plain(field(item,'pubDate'));
  const content=decode(field(item,'content:encoded')||field(item,'description'));
  const imageURL=content.match(/<img[^>]*\bsrc=["']([^"']+)/i)?.[1]||item.match(/<media:(?:content|thumbnail)[^>]*\burl=["']([^"']+)/i)?.[1]||'';
  return {id:url,type:'Read',title,url,date,source:'Daily Collegian',description:'',image:trustedURL(imageURL,'dailycollegian.com')};
 }).filter(x=>x.url&&x.title&&!isNaN(Date.parse(x.date)));
}
module.exports = async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const upstream=await fetch(FEED,{signal:AbortSignal.timeout(8000),headers:{'Accept':'application/rss+xml, application/xml, text/xml','User-Agent':'CampusLIVE-UMass/1.0 (student homepage; https://campuslive-umass.vercel.app/)'}});
  if(!upstream.ok)throw new Error('Feed unavailable');
  const body=await upstream.text();if(body.length>2000000)throw new Error('Feed too large');
  const items=parseFeed(body);if(!items.length)throw new Error('Empty feed');
  // Enrich the first three preview cards from first-party Open Graph image metadata.
  await Promise.all(items.slice(0,3).filter(i=>!i.image).map(async item=>{
   try{
    const page=await fetch(item.url,{signal:AbortSignal.timeout(2500)});if(!page.ok)return;
    const html=await page.text();
    const tags=html.match(/<meta\b[^>]*>/gi)||[];
    const tag=tags.find(t=>/property=["']og:image["']/i.test(t));
    item.image=trustedURL(tag?.match(/\bcontent=["']([^"']+)/i)?.[1]||'','dailycollegian.com');
   }catch{/* A missing preview image must not prevent reading the news. */}
  }));
  res.setHeader('Cache-Control','public, s-maxage=900, stale-while-revalidate=3600');
  return res.status(200).json({items,fetchedAt:new Date().toISOString(),source:FEED});
 }catch{return res.status(502).json({error:'News is temporarily unavailable. Use the source links or saved snapshot.'});}
};
module.exports.parseFeed=parseFeed;
