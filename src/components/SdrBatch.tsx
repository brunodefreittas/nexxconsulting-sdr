"use client";
import { useState, useRef, useCallback } from "react";

type Lead = {
  id: number; nome: string; email: string; cargo: string; func: string;
  empresa: string; site: string; industria: string; segmento: string; area: string;
  status: "pending" | "loading" | "done" | "error";
  result: { subject: string; body: string; signals: string[]; objections: { barrier: string; response: string }[] } | null;
};
type ManualForm = { nome: string; email: string; cargo: string; empresa: string; site: string; segmento: string; area: string };

const SEGMENTOS = ["Indústria","Agro e Cooperativas","Distribuição e Logística","Varejo e E-commerce","Construção e Projetos (EPC)","Energia, Óleo e Gás e Mineração","Saúde e Educação","Serviços Financeiros e Profissionais","Tecnologia e Telecom","Setor Público e Terceiro Setor","Outro"];
const AREAS = ["Diretoria / CEO","Financeiro / CFO","Controladoria","Contabilidade","Compras / Suprimentos","Planejamento / FP&A","Operações / COO","Industrial / Produção","Logística / Supply Chain","Qualidade","Manutenção","Engenharia","PCP","TI","Projetos / PMO","Comercial / Vendas","Trade / Pós-vendas","Marketing","RH / Gente e Gestão","Jurídico","Fiscal / Tributário","Auditoria / Riscos","ESG / Sustentabilidade","Atendimento / CX","Outro"];

function mapIndustry(ind: string): string {
  const i = (ind||"").toLowerCase();
  if (i.includes("farm")||i.includes("agr")||i.includes("crop")||i.includes("coop")) return "Agro e Cooperativas";
  if (i.includes("manufactur")||i.includes("industrial")||i.includes("machinery")||i.includes("fabricat")) return "Indústria";
  if (i.includes("transport")||i.includes("logist")||i.includes("freight")||i.includes("distribut")) return "Distribuição e Logística";
  if (i.includes("retail")||i.includes("ecommerce")||i.includes("e-commerce")) return "Varejo e E-commerce";
  if (i.includes("software")||i.includes("tech")||i.includes("telecom")||i.includes("saas")) return "Tecnologia e Telecom";
  if (i.includes("health")||i.includes("medic")||i.includes("hospital")||i.includes("pharma")||i.includes("educ")) return "Saúde e Educação";
  if (i.includes("financ")||i.includes("bank")||i.includes("insur")||i.includes("consult")||i.includes("legal")||i.includes("account")) return "Serviços Financeiros e Profissionais";
  if (i.includes("construct")||i.includes("real estate")||i.includes("engineer")||i.includes("infra")) return "Construção e Projetos (EPC)";
  if (i.includes("energ")||i.includes("oil")||i.includes("gas")||i.includes("mining")) return "Energia, Óleo e Gás e Mineração";
  return "Outro";
}

function mapTitle(title: string, func: string): string {
  const t = (title||"").toLowerCase(); const f = (func||"").toLowerCase();
  if (t.includes("ceo")||t.includes("founder")||t.includes("president")||t.includes("owner")||t.includes("diretor exec")||t.includes("diretor geral")) return "Diretoria / CEO";
  if (t.includes("cfo")||t.includes("financ")||f.includes("financ")||f.includes("accounting")) return "Financeiro / CFO";
  if (t.includes("coo")||t.includes("operac")||f.includes("operations")) return "Operações / COO";
  if (t.includes("cto")||t.includes(" ti ")||t.includes(" it ")||t.includes("technolog")||f.includes("information technology")) return "TI";
  if (t.includes("compras")||t.includes("comprador")||t.includes("supriment")||t.includes("procurement")||f.includes("purchasing")||f.includes("procurement")) return "Compras / Suprimentos";
  if (t.includes("vend")||t.includes("comercial")||t.includes("sales")||f.includes("sales")) return "Comercial / Vendas";
  if (t.includes("logist")||t.includes("supply")||t.includes("estoque")) return "Logística / Supply Chain";
  if (t.includes("industrial")||t.includes("produ")||t.includes("manufact")) return "Industrial / Produção";
  if (t.includes("market")) return "Marketing";
  if (t.includes("rh")||t.includes("people")||t.includes("hr ")) return "RH / Gente e Gestão";
  return "Outro";
}

const SUFFIXES = /\b(ltda|s\.a\.|sa|s\/a|me|epp|eireli|inc|llc|corp|ltd|gmbh|bv|srl|lda|cia|co\.|limited|holding|group|grupo)\b\.?/gi;
function normCo(name: string): string {
  if (!name) return name;
  if (name !== name.toUpperCase()) return name;
  return name.replace(SUFFIXES,"").replace(/\s{2,}/g," ").trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
}
function normUrl(url: string): string {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function parseCSV(text: string): Record<string,string>[] {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h=>h.replace(/"/g,"").trim());
  return lines.slice(1).map(line=>{
    const values = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g)||[];
    const row: Record<string,string> = {};
    headers.forEach((h,i)=>{ row[h]=(values[i]||"").replace(/"/g,"").trim(); });
    return row;
  });
}

function rowToLead(row: Record<string,string>, idx: number): Lead {
  return { id:idx, nome:row["First name"]||"", email:row["Email"]||"", cargo:row["Title"]||"", func:row["Function (AI Field)"]||"", empresa:normCo(row["Company Name"]||""), site:normUrl(row["Company Website"]||""), industria:row["Company Industry"]||"", segmento:mapIndustry(row["Company Industry"]||""), area:mapTitle(row["Title"]||"",row["Function (AI Field)"]||""), status:"pending", result:null };
}

function manualToLead(form: ManualForm, idx: number): Lead {
  return { id:idx, nome:form.nome, email:form.email||"", cargo:form.cargo, func:"", empresa:normCo(form.empresa), site:normUrl(form.site), industria:form.segmento, segmento:form.segmento, area:form.area, status:"pending", result:null };
}

function strip(text: string): string {
  return (text||"").replace(/\*\*(.+?)\*\*/g,"$1").replace(/\*(.+?)\*/g,"$1").replace(/#+\s/g,"").replace(/\[(.+?)\]\(.+?\)/g,"$1").replace(/`(.+?)`/g,"$1").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\n{3,}/g,"\n\n").trim();
}

function CopyBtn({ text, label="Copiar", sx }: { text:string; label?:string; sx?: React.CSSProperties }) {
  const [ok,setOk] = useState(false);
  return <button onClick={()=>navigator.clipboard.writeText(text).then(()=>{ setOk(true); setTimeout(()=>setOk(false),1800); })} style={{...S.copyBtn,...sx}}>{ok?"Copiado!":label}</button>;
}

function Dot({ status }: { status:string }) {
  const c: Record<string,string> = { pending:"#aaa", loading:"#f0a500", done:"#1D9E75", error:"#E24B4A" };
  return <span style={{...S.dot,background:c[status]||"#aaa"}} />;
}

function ManualForm({ onAdd, onCancel }: { onAdd:(f:ManualForm)=>void; onCancel:()=>void }) {
  const [f,setF] = useState<ManualForm>({ nome:"",email:"",cargo:"",empresa:"",site:"",segmento:"",area:"" });
  const [err,setErr] = useState("");
  const u = (k:keyof ManualForm)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF(p=>({...p,[k]:e.target.value}));
  return (
    <div style={S.card}>
      <div style={{fontSize:14,fontWeight:500,marginBottom:12}}>Adicionar lead manualmente</div>
      <div style={S.g2}>
        <div style={S.fi}><label style={S.lb}>Nome *</label><input style={S.inp} placeholder="Ex: Rafael Souza" value={f.nome} onChange={u("nome")} /></div>
        <div style={S.fi}><label style={S.lb}>E-mail</label><input style={S.inp} placeholder="rafael@empresa.com" value={f.email} onChange={u("email")} /></div>
        <div style={S.fi}><label style={S.lb}>Cargo *</label><input style={S.inp} placeholder="Ex: Gerente Industrial" value={f.cargo} onChange={u("cargo")} /></div>
        <div style={S.fi}><label style={S.lb}>Empresa *</label><input style={S.inp} placeholder="Ex: Metalúrgica São Paulo" value={f.empresa} onChange={u("empresa")} /></div>
        <div style={{...S.fi,gridColumn:"1/-1"}}><label style={S.lb}>Site</label><input style={S.inp} placeholder="www.empresa.com.br" value={f.site} onChange={u("site")} /></div>
        <div style={S.fi}><label style={S.lb}>Segmento *</label><select style={S.inp} value={f.segmento} onChange={u("segmento")}><option value="">Selecione...</option>{SEGMENTOS.map(s=><option key={s}>{s}</option>)}</select></div>
        <div style={S.fi}><label style={S.lb}>Área *</label><select style={S.inp} value={f.area} onChange={u("area")}><option value="">Selecione...</option>{AREAS.map(a=><option key={a}>{a}</option>)}</select></div>
      </div>
      {err&&<div style={{fontSize:12,color:"#c0392b",marginTop:8}}>{err}</div>}
      <div style={{display:"flex",gap:8,marginTop:14}}>
        <button style={{...S.genBtn,flex:2}} onClick={()=>{ if(!f.nome||!f.empresa||!f.cargo||!f.segmento||!f.area){ setErr("Preencha os campos obrigatórios."); return; } onAdd(f); }}>Adicionar lead</button>
        <button style={{...S.navBtn,flex:1}} onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}

export default function SdrBatch() {
  const [leads,setLeads] = useState<Lead[]>([]);
  const [idx,setIdx] = useState(0);
  const [mode,setMode] = useState<"entry"|"batch">("entry");
  const [showForm,setShowForm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const queue = useRef<number[]>([]);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const rows = parseCSV(ev.target?.result as string);
      const parsed = rows.map(rowToLead).filter(l=>l.nome&&l.empresa);
      setLeads(prev=>{ const off=prev.length; return [...prev,...parsed.map((l,i)=>({...l,id:off+i}))]; });
      setMode("batch"); setIdx(0);
    };
    reader.readAsText(file);
  }

  function handleAddManual(form: ManualForm) {
    setLeads(prev=>{ const lead=manualToLead(form,prev.length); return [...prev,lead]; });
    setShowForm(false); setMode("batch");
  }

  const gen = useCallback(async (i: number) => {
    const lead = leads[i]; if(!lead) return;
    setLeads(prev=>{ const n=[...prev]; n[i]={...n[i],status:"loading"}; return n; });
    try {
      const res = await fetch("/api/generate", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ id:lead.id, nome:lead.nome, cargo:lead.cargo, empresa:lead.empresa, site:lead.site, segmento:lead.segmento, industria:lead.industria, area:lead.area }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error||"Erro na API.");
      setLeads(prev=>{ const n=[...prev]; n[i]={...n[i],status:"done",result:{ subject:strip(data.subject), body:strip(data.body), signals:data.research_signals||[], objections:data.objections||[] }}; return n; });
    } catch {
      setLeads(prev=>{ const n=[...prev]; n[i]={...n[i],status:"error"}; return n; });
    }
    if (queue.current.length>0) setTimeout(()=>{ const next=queue.current.shift()!; gen(next); },600);
  },[leads]);

  function genAll() { queue.current=leads.map((_,i)=>i).filter(i=>leads[i].status!=="done"); if(queue.current.length) gen(queue.current.shift()!); }

  const done = leads.filter(l=>l.status==="done").length;
  const pct = leads.length ? Math.round((done/leads.length)*100) : 0;
  const cur = leads[idx];

  const groups: { empresa:string; items:{lead:Lead;idx:number}[] }[] = [];
  const seen: Record<string,number> = {};
  leads.forEach((l,i)=>{ const k=l.empresa||"(sem empresa)"; if(seen[k]===undefined){ seen[k]=groups.length; groups.push({empresa:k,items:[]}); } groups[seen[k]].items.push({lead:l,idx:i}); });

  if (mode==="entry") return (
    <div style={S.page}><div style={S.cont}>
      <h1 style={S.title}>SDR em lote</h1>
      <p style={S.sub}>Nexx Consulting — Leila Resende</p>
      {showForm
        ? <ManualForm onAdd={handleAddManual} onCancel={()=>setShowForm(false)} />
        : <div style={{display:"flex",flexDirection:"column",gap:12,marginTop:20}}>
            <div style={S.uploadZone} onClick={()=>fileRef.current?.click()}>
              <div style={{fontSize:26,marginBottom:8,color:"#aaa"}}>↑</div>
              <div style={{fontSize:14,fontWeight:500,marginBottom:4}}>Importar CSV de leads</div>
              <div style={{fontSize:12,color:"#888",lineHeight:1.6}}>Colunas: First name, Email, Title, Function (AI Field), Company Name, Company Website, Company Industry</div>
              <input ref={fileRef} type="file" accept=".csv" style={{display:"none"}} onChange={handleFile} />
            </div>
            <div style={{textAlign:"center",fontSize:12,color:"#aaa"}}>ou</div>
            <button style={S.genBtn} onClick={()=>setShowForm(true)}>Adicionar lead manualmente</button>
          </div>
      }
    </div></div>
  );

  return (
    <div style={S.page}><div style={S.cont}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
        <div><h1 style={S.title}>SDR em lote</h1><p style={S.sub}>Nexx Consulting — Leila Resende</p></div>
        <div style={{display:"flex",gap:8}}>
          <div style={S.stat}><div style={S.statN}>{leads.length}</div><div style={S.statL}>leads</div></div>
          <div style={S.stat}><div style={{...S.statN,color:"#1D9E75"}}>{done}</div><div style={S.statL}>prontos</div></div>
          <div style={S.stat}><div style={S.statN}>{leads.length-done}</div><div style={S.statL}>pendentes</div></div>
        </div>
      </div>
      <div style={S.progWrap}><div style={{...S.progBar,width:`${pct}%`}} /></div>
      <div style={S.layout}>
        <div style={S.sidebar}>
          <div style={S.sbHead}>
            <span style={{fontSize:12,color:"#888"}}>{leads.length} leads</span>
            <button style={S.copyBtn} onClick={genAll}>Gerar todos ↗</button>
          </div>
          <div style={{overflowY:"auto",maxHeight:460}}>
            {groups.map(g=>(
              <div key={g.empresa}>
                <div style={S.grpHead}><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{g.empresa}</span><span style={S.grpCnt}>{g.items.length}</span></div>
                {g.items.map(({lead:l,idx:i})=>(
                  <div key={l.id} style={{...S.li,...S.liIn,...(i===idx?S.liAct:{})}} onClick={()=>setIdx(i)}>
                    <Dot status={l.status} />
                    <div style={{overflow:"hidden"}}><div style={S.liName}>{l.nome}</div><div style={S.liCo}>{l.cargo}</div></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{borderTop:"0.5px solid #f0f0f0",padding:"8px 12px",display:"flex",gap:6}}>
            <button style={{...S.copyBtn,flex:1}} onClick={()=>fileRef.current?.click()}>+ CSV</button>
            <button style={{...S.copyBtn,flex:1}} onClick={()=>setShowForm(true)}>+ Manual</button>
            <input ref={fileRef} type="file" accept=".csv" style={{display:"none"}} onChange={handleFile} />
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {showForm && <ManualForm onAdd={handleAddManual} onCancel={()=>setShowForm(false)} />}
          {!showForm&&(!cur
            ? <div style={S.empty}>Selecione um lead.</div>
            : cur.status==="loading"
              ? <div style={S.card}><div style={{fontSize:14,color:"#888"}}>Pesquisando {cur.empresa} e gerando e-mail para {cur.nome}...<br/><span style={{fontSize:12,color:"#aaa"}}>O Firecrawl está buscando informações da empresa.</span></div></div>
              : cur.status==="done"&&cur.result
                ? <>
                    <div style={S.card}><div style={S.cardLbl}><span>Assunto</span><CopyBtn text={cur.result.subject} /></div><div style={{fontSize:14,lineHeight:1.7}}>{cur.result.subject}</div></div>
                    <div style={S.card}><div style={S.cardLbl}><span>Corpo do e-mail</span><CopyBtn text={cur.result.body} /></div><pre style={S.pre}>{cur.result.body}</pre></div>
                    <CopyBtn text={`Assunto: ${cur.result.subject}\n\n${cur.result.body}`} label="Copiar tudo (assunto + corpo)" sx={S.copyAll} />
                    {cur.result.signals.length>0&&<div style={S.card}><div style={S.cardLbl}><span>Sinais usados</span></div><ul style={{listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:4}}>{cur.result.signals.map((s,i)=><li key={i} style={{fontSize:12,color:"#666",padding:"4px 8px",background:"#fafafa",borderRadius:6}}>{s}</li>)}</ul></div>}
                    {cur.result.objections.length>0&&<div style={S.card}><div style={S.cardLbl}><span>Objeções</span></div><div style={S.objGrid}>{cur.result.objections.map((o,i)=><div key={i} style={S.objCard}><div style={S.objB}>{o.barrier}</div><div style={S.objR}>{o.response}</div></div>)}</div></div>}
                    <div style={S.navBar}>
                      <button style={S.navBtn} disabled={idx===0} onClick={()=>setIdx(idx-1)}>← Anterior</button>
                      <button style={S.navBtn} onClick={()=>gen(idx)}>Regerar ↗</button>
                      <button style={S.navBtn} disabled={idx===leads.length-1} onClick={()=>setIdx(idx+1)}>Próximo →</button>
                    </div>
                  </>
                : cur.status==="error"
                  ? <div style={S.card}><div style={{fontSize:13,color:"#c0392b",marginBottom:12}}>Erro ao gerar.</div><button style={S.genBtn} onClick={()=>gen(idx)}>Tentar novamente ↗</button></div>
                  : <div style={S.card}>
                      <div style={{fontSize:15,fontWeight:500,marginBottom:4}}>{cur.nome}</div>
                      <div style={{fontSize:13,color:"#888",marginBottom:12}}>{cur.cargo} — {cur.empresa}</div>
                      <div style={{fontSize:12,color:"#888",marginBottom:2}}>Segmento: <b style={{color:"inherit"}}>{cur.segmento}</b></div>
                      <div style={{fontSize:12,color:"#888",marginBottom:16}}>Área: <b style={{color:"inherit"}}>{cur.area}</b></div>
                      <button style={S.genBtn} onClick={()=>gen(idx)}>Gerar e-mail para {cur.nome} ↗</button>
                      <div style={S.navBar}>
                        <button style={S.navBtn} disabled={idx===0} onClick={()=>setIdx(idx-1)}>← Anterior</button>
                        <button style={S.navBtn} disabled={idx===leads.length-1} onClick={()=>setIdx(idx+1)}>Próximo →</button>
                      </div>
                    </div>
          )}
        </div>
      </div>
    </div></div>
  );
}

const S: Record<string,React.CSSProperties> = {
  page:{fontFamily:"Inter, system-ui, sans-serif",background:"#f5f5f3",minHeight:"100vh",padding:"1.5rem 1rem"},
  cont:{maxWidth:720,margin:"0 auto"},
  title:{fontSize:20,fontWeight:500,color:"#1a1a1a",margin:0},
  sub:{fontSize:13,color:"#888",margin:"3px 0 0"},
  uploadZone:{border:"0.5px dashed #ccc",borderRadius:12,padding:"2rem 1.5rem",textAlign:"center",cursor:"pointer",background:"#fff"},
  layout:{display:"grid",gridTemplateColumns:"210px 1fr",gap:12,alignItems:"start"},
  sidebar:{background:"#fff",border:"0.5px solid #e0e0e0",borderRadius:12,overflow:"hidden"},
  sbHead:{padding:"10px 12px",borderBottom:"0.5px solid #e0e0e0",display:"flex",alignItems:"center",justifyContent:"space-between"},
  grpHead:{padding:"7px 12px 5px",background:"#fafafa",borderBottom:"0.5px solid #f0f0f0",fontSize:11,fontWeight:500,color:"#888",display:"flex",alignItems:"center",justifyContent:"space-between",gap:4},
  grpCnt:{background:"#efefef",color:"#888",borderRadius:10,fontSize:10,fontWeight:500,padding:"1px 6px",flexShrink:0},
  li:{padding:"8px 12px 8px 10px",borderBottom:"0.5px solid #f0f0f0",cursor:"pointer",display:"flex",alignItems:"center",gap:8},
  liIn:{paddingLeft:18},
  liAct:{background:"#f5f5f3",borderLeft:"2px solid #aaa",paddingLeft:16},
  liName:{fontSize:13,fontWeight:500,color:"#1a1a1a",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},
  liCo:{fontSize:12,color:"#888",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"},
  dot:{display:"inline-block",width:7,height:7,borderRadius:"50%",flexShrink:0},
  card:{background:"#fff",border:"0.5px solid #e0e0e0",borderRadius:12,padding:"1rem 1.25rem"},
  cardLbl:{fontSize:12,fontWeight:500,color:"#888",textTransform:"uppercase",letterSpacing:"0.04em",marginBottom:8,display:"flex",alignItems:"center",justifyContent:"space-between"},
  pre:{fontFamily:"Inter, system-ui, sans-serif",fontSize:13,color:"#1a1a1a",lineHeight:1.8,whiteSpace:"pre-wrap",wordBreak:"break-word",margin:0},
  copyBtn:{fontSize:12,color:"#666",background:"transparent",border:"0.5px solid #ddd",borderRadius:6,padding:"3px 8px",cursor:"pointer",fontFamily:"Inter, system-ui, sans-serif"},
  copyAll:{width:"100%",padding:10,fontSize:13,fontWeight:500,fontFamily:"Inter, system-ui, sans-serif",color:"#1a1a1a",background:"#f5f5f3",border:"0.5px solid #ddd",borderRadius:8,cursor:"pointer",textAlign:"center"},
  navBar:{display:"flex",gap:8,marginTop:4},
  navBtn:{flex:1,padding:"8px 0",fontSize:13,fontFamily:"Inter, system-ui, sans-serif",color:"#1a1a1a",background:"#fff",border:"0.5px solid #ddd",borderRadius:8,cursor:"pointer"},
  genBtn:{width:"100%",padding:"10px 0",fontSize:14,fontWeight:500,fontFamily:"Inter, system-ui, sans-serif",color:"#1a1a1a",background:"#fff",border:"0.5px solid #ccc",borderRadius:8,cursor:"pointer"},
  empty:{textAlign:"center",padding:"2rem",color:"#888",fontSize:14},
  progWrap:{height:3,background:"#e0e0e0",borderRadius:2,marginBottom:12},
  progBar:{height:3,background:"#1D9E75",borderRadius:2,transition:"width .4s"},
  stat:{background:"#f5f5f3",borderRadius:8,padding:"6px 12px",textAlign:"center",minWidth:52},
  statN:{fontSize:18,fontWeight:500,color:"#1a1a1a"},
  statL:{fontSize:11,color:"#888"},
  objGrid:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:4},
  objCard:{background:"#fafafa",borderRadius:8,padding:"8px 10px"},
  objB:{fontSize:11,fontWeight:500,color:"#888",marginBottom:3},
  objR:{fontSize:12,color:"#1a1a1a",lineHeight:1.5},
  g2:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12},
  fi:{display:"flex",flexDirection:"column",gap:5},
  lb:{fontSize:12,fontWeight:500,color:"#666"},
  inp:{fontFamily:"Inter, system-ui, sans-serif",fontSize:13,color:"#1a1a1a",background:"#fafafa",border:"0.5px solid #ddd",borderRadius:8,padding:"7px 10px",outline:"none",width:"100%",boxSizing:"border-box"},
};
