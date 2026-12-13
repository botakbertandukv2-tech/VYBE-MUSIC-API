import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = Number(process.env.SERVER_PORT || process.env.PORT || 3000);
const CLIENT_ID = (process.env.JAMENDO_CLIENT_ID || 'c86340ca').trim();
const API = 'https://api.jamendo.com/v3.0';
app.disable('x-powered-by');
app.use(cors({origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(x=>x.trim()) : '*'}));
app.use(express.json({limit:'32kb'}));

function requireClientId(res) {
  if (!CLIENT_ID) { res.status(503).json({error:'Jamendo API belum dikonfigurasi. Isi JAMENDO_CLIENT_ID di file .env.'}); return false; }
  return true;
}
async function jamendo(path, params={}) {
  const u = new URL(`${API}/${path}/`);
  u.search = new URLSearchParams({client_id:CLIENT_ID, format:'json', ...params}).toString();
  const r = await fetch(u, {headers:{'Accept':'application/json'}, signal:AbortSignal.timeout(20000)});
  if (!r.ok) throw new Error(`Jamendo returned ${r.status}`);
  const data = await r.json();
  if (data.headers?.status === 'failed') throw new Error(data.headers.error_message || 'Jamendo API error');
  return data;
}
app.get('/health', (_req,res)=>res.json({app:'VYBE MUSIC API',version:'2.0.1',status:'online',provider:'Jamendo',configured:Boolean(CLIENT_ID),node:process.version}));
app.get('/api/search', async (req,res)=>{
  if (!requireClientId(res)) return;
  const q = String(req.query.q || '').trim();
  if (!q || q.length > 100) return res.status(400).json({error:'Parameter q wajib diisi (maksimal 100 karakter).'});
  try {
    const data = await jamendo('tracks',{search:q,limit:'30',audioformat:'mp32',include:'licenses',imagesize:'300'});
    res.json({query:q,results:(data.results||[]).map(track)});
  } catch(e) { console.error('search:',e.message); res.status(502).json({error:'Pencarian Jamendo gagal. Coba lagi nanti.'}); }
});
app.get('/api/featured', async (_req,res)=>{
  if (!requireClientId(res)) return;
  try {
    const data = await jamendo('tracks',{featured:'1',limit:'24',audioformat:'mp32',include:'licenses',imagesize:'300'});
    let results=(data.results||[]).map(track);
    if (!results.length) { const fallback=await jamendo('tracks',{order:'popularity_week',limit:'24',audioformat:'mp32',include:'licenses',imagesize:'300'}); results=(fallback.results||[]).map(track); }
    res.json({results});
  } catch(e) { console.error('featured:',e.message); res.status(502).json({error:'Katalog Jamendo gagal dimuat.'}); }
});
function track(t) { return {id:String(t.id),name:t.name,artist_name:t.artist_name,album_name:t.album_name||'',image:t.image||'',duration:t.duration||0,license_ccurl:t.license_ccurl||''}; }
app.get('/api/stream/:id', async (req,res)=>{
  if (!requireClientId(res)) return;
  const id=String(req.params.id);
  if (!/^\\d+$/.test(id)) return res.status(400).json({error:'Track ID tidak valid.'});
  try {
    const u=new URL(`${API}/tracks/file/`);
    u.search=new URLSearchParams({client_id:CLIENT_ID,id,audioformat:'mp32',action:'stream'}).toString();
    const upstream=await fetch(u,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(20000)});
    const location=upstream.headers.get('location');
    if (upstream.status>=300 && upstream.status<400 && location) return res.redirect(302,location);
    return res.status(upstream.status||502).json({error:'Audio tidak tersedia untuk track ini.'});
  } catch(e) { console.error('stream:',e.message); res.status(502).json({error:'Gagal menghubungkan audio Jamendo.'}); }
});
app.use((req,res)=>res.status(404).json({error:'Endpoint tidak ditemukan.'}));
app.listen(PORT,'0.0.0.0',()=>console.log(`VYBE MUSIC API listening on ${PORT}`));
