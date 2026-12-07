const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS"};
const feeds = [
 {publisher:"BBC News",url:"https://feeds.bbci.co.uk/news/world/rss.xml",region:"World"},
 {publisher:"The Guardian",url:"https://www.theguardian.com/environment/rss",region:"Environment & Climate Change"},
 {publisher:"NASA",url:"https://www.nasa.gov/news-release/feed/",region:"Science & Technology"},
 {publisher:"UN News",url:"https://news.un.org/feed/subscribe/en/news/all/rss.xml",region:"World"},
 {publisher:"The Hindu",url:"https://www.thehindu.com/news/national/feeder/default.rss",region:"India"}
];
const clean=s=>(s||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim().slice(0,360);
const classify=s=>{const t=s.toLowerCase();if(/renewable energy|solar power|wind power|clean energy/.test(t))return 'Renewable Energy';if(/climate|environment|biodiversity|wildlife|conservation|pollution|carbon/.test(t))return 'Environment & Climate Change';if(/sustainab|circular economy|green technology|recycl/.test(t))return 'Sustainability & Green Technology';if(/agricultur|farmer|farming|crop|rural development/.test(t))return 'Agriculture & Rural Development';if(/research|university|education|scientist|study finds/.test(t))return 'Education & Research';if(/health|hospital|disease/.test(t))return 'Health & Society';if(/artificial intelligence|technology|space|robot|cyber/.test(t))return 'Science & Technology';if(/india|indian|delhi|mumbai|haryana/.test(t))return 'India';return 'World'};
let cache=null;
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='GET'&&req.method!=='POST')return new Response('Method not allowed',{status:405,headers:cors});
 if(cache&&Date.now()-cache.at<300000)return Response.json({articles:cache.articles,cached:true},{headers:cors});
 const fetched=await Promise.allSettled(feeds.map(async f=>{
  const res=await fetch(f.url,{headers:{'User-Agent':'EcoHub-Newsroom/1.0'},signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw new Error(f.publisher+' feed unavailable');
  const doc=new DOMParser().parseFromString(await res.text(),'text/xml');
  return Array.from(doc.querySelectorAll('item')).slice(0,18).map(item=>{
   const text=tag=>item.querySelector(tag)?.textContent?.trim()||'';
   const title=clean(text('title')),url=text('link')||text('guid'),summary=clean(text('description')),date=text('pubDate');
   return {id:f.publisher+':'+url,title,url,summary,publisher:f.publisher,publishedAt:date&&!Number.isNaN(Date.parse(date))?new Date(date).toISOString():new Date().toISOString(),category:classify(title+' '+summary),breaking:/breaking|urgent|developing/i.test(title+' '+summary)};
  }).filter(a=>a.title&&/^https?:\/\//i.test(a.url));
 }));
 const articles=fetched.flatMap(x=>x.status==='fulfilled'?x.value:[]).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).filter((a,i,all)=>all.findIndex(x=>x.title.toLowerCase()===a.title.toLowerCase())===i).slice(0,70);
 if(!articles.length)return Response.json({articles:[],error:'News feeds are temporarily unavailable. Please try again later.'},{status:502,headers:cors});
 cache={at:Date.now(),articles};return Response.json({articles,cached:false},{headers:cors});
});
