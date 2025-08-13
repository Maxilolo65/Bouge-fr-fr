import { NextResponse } from "next/server";

// Opendatasoft dataset that lists ALL public OpenAgenda events
// https://public.opendatasoft.com/explore/dataset/evenements-publics-openagenda/api/
const DATASET = "evenements-publics-openagenda";
const BASE = "https://public.opendatasoft.com/api/records/1.0/search/";

function refine(param: string, value: string){
  // Opendatasoft refine syntax => refine.<field>=<value>
  return `&refine.${encodeURIComponent(param)}=${encodeURIComponent(value)}`;
}

// Normalize ODS record into our frontend shape
function normalize(rec: any){
  const f = rec.fields || {};
  // Fields commonly present in the dataset
  const title = f.title || f.title_fr || f.title_en || f.longtitle_fr || "Évènement";
  const city = f.city || f.city_fr || f.city_en || "";
  const venue = f.location_name || f.placename || f.address || city || "";
  const date = f.firstdate_begin || f.date_start || f.timestamp || f.updated_at || null;
  const category = (Array.isArray(f.keywords_fr) && f.keywords_fr[0]) || (Array.isArray(f.keywords) && f.keywords[0]) || "Culture";
  const image = f.image || (Array.isArray(f.image) ? f.image[0] : null) || f.thumbnail || null;
  const dept = f.department_code || f.department || "";
  const postal = f.postal_code || f.zipcode || "";
  const zone = f.country && /france/i.test(f.country) ? "France" : "DOM-TOM";
  const desc = f.description_fr || f.free_text_fr || f.description || "";
  const sourceUrl = f.permalink || f.url || f.link || rec?.recordid ? `https://public.opendatasoft.com/explore/dataset/${DATASET}/table/?refine.recordid=${rec.recordid}` : undefined;
  return { id: rec.recordid, title, city, venue, date, category, image, desc, capacity: null, dept, postal, zone, sourceUrl };
}

export async function GET(req: Request){
  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "";
  const city = url.searchParams.get("city") || "";
  const dept = url.searchParams.get("dept") || "";
  const postal = url.searchParams.get("postal") || "";
  const category = url.searchParams.get("category") || "";
  const zone = url.searchParams.get("zone") || "";
  const sort = url.searchParams.get("sort") || "date-asc";
  const limit = Math.min(parseInt(url.searchParams.get("limit") || "50", 10), 200);

  // Build ODS query
  let api = `${BASE}?dataset=${DATASET}&rows=${limit}`;
  if (q) api += `&q=${encodeURIComponent(q)}`;
  if (city) api += refine("city", city);
  if (dept) api += refine("department_code", dept);
  if (postal) api += refine("postal_code", postal);
  if (category && category !== "Tous") api += refine("keywords_fr", category);
  // Zone: dataset includes overseas; we'll filter client side by country if needed

  try{
    const r = await fetch(api, { next: { revalidate: 60 } });
    if(!r.ok){
      const text = await r.text();
      return NextResponse.json({ error: "Upstream error", status: r.status, text }, { status: 502 });
    }
    const data = await r.json();
    let events = (data.records || []).map(normalize);

    // Post-filter for zone if set
    if (zone && zone !== "Toutes"){
      events = events.filter(e => zone === "France" ? e.zone === "France" : e.zone === "DOM-TOM");
    }
    if (sort === "date-asc"){
      events.sort((a:any,b:any)=> new Date(a.date||0).getTime() - new Date(b.date||0).getTime());
    } else if (sort === "ville-asc"){
      events.sort((a:any,b:any)=> (a.city||"").localeCompare(b.city||"", "fr"));
    }
    return NextResponse.json({ ok: true, events, upstreamQuery: api });
  }catch(e:any){
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}