"use client";
import { useEffect, useMemo, useState } from "react";

const CATEGORIES = ["Tous","Nuit","Nature","Culture","Atelier","Danse","Business"];
const ZONES = ["Toutes","France","DOM-TOM"];

function fmt(dt){ try{ return new Date(dt).toLocaleString('fr-FR',{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});}catch{return dt;}}

export default function Page(){
  const [q,setQ]=useState(""); const [city,setCity]=useState(""); const [dept,setDept]=useState(""); const [postal,setPostal]=useState("");
  const [category,setCategory]=useState("Tous"); const [zone,setZone]=useState("Toutes"); const [sort,setSort]=useState("date-asc");
  const [events,setEvents]=useState([]); const [loading,setLoading]=useState(false); const [err,setErr]=useState("");

  const run = async ()=>{
    setLoading(true); setErr("");
    const params = new URLSearchParams({ q, city, dept, postal, category, zone, sort, limit:"60" });
    try{
      const res = await fetch("/api/events?"+params.toString(), { cache: "no-store" });
      if(!res.ok){ throw new Error("HTTP "+res.status); }
      const data = await res.json();
      setEvents(data.events||[]);
    }catch(e){ setErr(String(e)); } finally { setLoading(false); }
  };

  useEffect(()=>{ const t=setTimeout(run, 300); return ()=>clearTimeout(t); }, [q,city,dept,postal,category,zone,sort]);

  return (
    <div>
      <header style={{position:'sticky',top:0,backdropFilter:'blur(6px)',background:'#fff8',borderBottom:'1px solid #eee',padding:'12px 16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <div style={{width:36,height:36,borderRadius:12,background:'#000',color:'#fff',display:'grid',placeItems:'center',fontWeight:700}}>BF</div>
          <div><div style={{fontWeight:600}}>bougefr</div><div style={{fontSize:12,color:'#666'}}>OpenAgenda (réel) • France & DOM-TOM</div></div>
        </div>
        <div style={{fontSize:12,color:'#555'}}>Données en direct via OpenAgenda (Opendatasoft)</div>
      </header>

      <section style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr 1fr',gap:8,padding:'12px 16px',borderBottom:'1px solid #eee',background:'#fafafa'}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Thème, lieu…" style={inputStyle}/>
        <input value={city} onChange={e=>setCity(e.target.value)} placeholder="Ville (ex. Paris)" style={inputStyle}/>
        <input value={dept} onChange={e=>setDept(e.target.value)} placeholder="Département (ex. 75)" style={inputStyle}/>
        <input value={postal} onChange={e=>setPostal(e.target.value)} placeholder="Code postal (ex. 75001)" style={inputStyle}/>
        <select value={sort} onChange={e=>setSort(e.target.value)} style={inputStyle}>
          <option value="date-asc">Tri : date</option>
          <option value="ville-asc">Tri : ville (A→Z)</option>
        </select>
        <div style={{gridColumn:'1/6',display:'flex',gap:6,flexWrap:'wrap'}}>
          {ZONES.map(z=><button key={z} onClick={()=>setZone(z)} className={zone===z?'active':''} style={pillStyle(zone===z)}>{z}</button>)}
          {CATEGORIES.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'active':''} style={pillStyle(category===c)}>{c}</button>)}
        </div>
      </section>

      <main style={{padding:16}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',color:'#666',padding:'0 4px'}}>
          <div>{loading ? "Chargement…" : events.length+" événement(s) trouvé(s)"}</div>
          <div style={{fontSize:12,color:'#777'}}>© bougefr • Créateurs : gratuit. Participants : 10 chats gratuits puis 2 €/mois (ou 20 €/an). Aucun paiement à l’inscription.</div>
        </div>
        {err && <div style={{marginTop:10,padding:10,border:'1px solid #f5c2c7',background:'#f8d7da',color:'#842029',borderRadius:10}}>Erreur: {err}</div>}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3, minmax(0,1fr))',gap:16,marginTop:12}}>
          {events.map((e)=>(
            <div key={e.id} style={{border:'1px solid #eee',borderRadius:14,overflow:'hidden',background:'#fff'}}>
              <img src={e.image||"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop"} alt={e.title} style={{width:'100%',height:180,objectFit:'cover'}}/>
              <div style={{padding:12}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
                  <div style={{fontWeight:600}}>{e.title}</div>
                  <span style={{fontSize:11,background:'#f7f7f8',border:'1px solid #eee',padding:'4px 8px',borderRadius:999}}>{e.zone||"France"}</span>
                </div>
                <div style={{color:'#666',fontSize:14,marginTop:6}}>{fmt(e.date)} • {e.venue} • {e.city}</div>
                <div style={{marginTop:8,color:'#333',fontSize:14}}>{e.desc}</div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
                  <a className="btn" style={btnStyle(false)} href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(e.venue)} target="_blank">Plan du lieu</a>
                  <a className="btn" style={btnStyle(false)} href={e.sourceUrl||"#"} target="_blank" rel="noreferrer">Voir la fiche</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

const inputStyle = {width:'100%',padding:'10px 12px',borderRadius:10,border:'1px solid #ddd',background:'#fff'};
const pillStyle = (active)=>({border:'1px solid '+(active?'#000':'#ddd'),background:active?'#000':'#fff',color:active?'#fff':'#111',borderRadius:999,padding:'6px 10px',cursor:'pointer'});
const btnStyle = (primary)=>({padding:'8px 10px',borderRadius:12,border:'1px solid '+(primary?'#000':'#ddd'),background:primary?'#000':'#fff',color:primary?'#fff':'#111',cursor:'pointer',textDecoration:'none'});