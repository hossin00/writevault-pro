import { useState } from 'react';
import { FileText, Plus, Trash2, Search, Download, Sparkles, Loader, X } from 'lucide-react';
import { format } from 'date-fns';
import { ai } from './utils/ai';

interface Doc { id:string; title:string; content:string; template:string; wordCount:number; createdAt:number; updatedAt:number; }
const TEMPLATES = ['✉️ Email', '📋 Report', '💡 Proposal', '📝 Blog Post', '📄 Letter', '🗒️ Free Write'];
const SAVE = 'wv_docs_v1';
const loadDocs = (): Doc[] => { try { return JSON.parse(localStorage.getItem(SAVE)||'[]'); } catch { return []; } };

export default function App() {
  const [docs, setDocs]     = useState<Doc[]>(loadDocs);
  const [view, setView]     = useState<'list'|'edit'>('list');
  const [current, setCurrent] = useState<Doc|null>(null);
  const [search, setSearch] = useState('');

  const save = (items: Doc[]) => { setDocs(items); localStorage.setItem(SAVE, JSON.stringify(items)); };
  const filtered = docs.filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.content.toLowerCase().includes(search.toLowerCase()));

  if (view === 'edit') return (
    <DocEditor doc={current} onSave={doc => {
      const u = docs.find(d => d.id===doc.id) ? docs.map(d => d.id===doc.id?doc:d) : [doc, ...docs];
      save(u); setView('list');
    }} onBack={() => setView('list')} />
  );

  return (
    <div style={{ minHeight:'100vh', background:'#080810', display:'flex', flexDirection:'column' }}>
      <header style={{ padding:'16px 20px', borderBottom:'1px solid #1e1b4b', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg,#6366f1,#4f46e5)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 14px #6366f130' }}><FileText size={16} color="white"/></div>
          <div>
            <div style={{ fontWeight:'700', fontSize:'16px', color:'white', lineHeight:1 }}>WriteVault Pro</div>
            <div style={{ fontSize:'11px', color:'#312e81', marginTop:'2px' }}>{docs.length} docs · {docs.reduce((s,d) => s+d.wordCount, 0).toLocaleString()} words</div>
          </div>
        </div>
        <button onClick={() => { setCurrent(null); setView('edit'); }} style={{ display:'flex', alignItems:'center', gap:'5px', padding:'8px 14px', borderRadius:'9px', background:'#6366f1', border:'none', color:'white', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Inter', boxShadow:'0 4px 12px #6366f130' }}>
          <Plus size={13}/> New doc
        </button>
      </header>
      <div style={{ flex:1, overflow:'auto', padding:'16px 20px' }}>
        <div style={{ position:'relative', marginBottom:'14px' }}>
          <Search size={13} style={{ position:'absolute', left:'11px', top:'50%', transform:'translateY(-50%)', color:'#312e81' }}/>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search documents…"
            style={{ width:'100%', background:'#0e0c1f', border:'1px solid #1e1b4b', borderRadius:'10px', padding:'9px 12px 9px 34px', color:'white', fontSize:'13px', outline:'none', fontFamily:'Inter' }}
            onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#1e1b4b'}/>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 20px' }}>
            <div style={{ fontSize:'52px', marginBottom:'16px' }}>✍️</div>
            <h3 style={{ fontSize:'20px', fontWeight:'700', color:'white', marginBottom:'8px' }}>{docs.length===0 ? 'Start writing' : 'No matches'}</h3>
            <p style={{ color:'#312e81', fontSize:'14px', marginBottom:'24px', lineHeight:'1.6', maxWidth:'240px', margin:'0 auto 24px' }}>
              {docs.length===0 ? 'Create documents with AI assistance.' : 'Try different search terms.'}
            </p>
            {docs.length===0 && <button onClick={() => { setCurrent(null); setView('edit'); }} style={{ padding:'12px 24px', borderRadius:'10px', background:'#6366f1', border:'none', color:'white', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Inter', boxShadow:'0 4px 16px #6366f130' }}>Create first document</button>}
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
            {[...filtered].sort((a,b) => b.updatedAt - a.updatedAt).map(doc => (
              <div key={doc.id} style={{ background:'#0e0c1f', border:'1px solid #1e1b4b', borderRadius:'12px', padding:'14px', cursor:'pointer', transition:'all 0.2s' }}
                onClick={() => { setCurrent(doc); setView('edit'); }}
                onMouseEnter={e => e.currentTarget.style.borderColor='#6366f130'} onMouseLeave={e => e.currentTarget.style.borderColor='#1e1b4b'}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'10px' }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ color:'white', fontSize:'14px', fontWeight:'500', marginBottom:'3px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{doc.title || 'Untitled'}</div>
                    <div style={{ color:'#312e81', fontSize:'11px', marginBottom:'6px' }}>{format(new Date(doc.updatedAt), 'MMM d, yyyy')} · {doc.wordCount} words · {doc.template}</div>
                    <div style={{ color:'#4c4891', fontSize:'12px', lineHeight:'1.5', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{doc.content}</div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); const u = docs.filter(d => d.id!==doc.id); save(u); }} style={{ padding:'5px', background:'none', border:'none', cursor:'pointer', color:'#312e81', flexShrink:0 }}><Trash2 size={13}/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DocEditor({ doc, onSave, onBack }: { doc:Doc|null; onSave:(d:Doc)=>void; onBack:()=>void }) {
  const [title,   setTitle]   = useState(doc?.title || '');
  const [content, setContent] = useState(doc?.content || '');
  const [template,setTemplate]= useState(doc?.template || '🗒️ Free Write');
  const [aiResult,setAiR]     = useState('');
  const [aiLoad,  setAiL]     = useState('');

  const words = content.trim().split(/\s+/).filter(Boolean).length;

  const exportDoc = () => {
    const text = '# ' + (title || 'Untitled') + '\n\n' + content;
    const blob = new Blob([text], { type:'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (title || 'document') + '.txt';
    a.click();
  };

  const runAI = async (type: string) => {
    if (!content.trim() || aiLoad) return;
    setAiL(type); setAiR('');
    try {
      let result = '';
      if (type === 'improve') {
        result = await ai('Improve this text professionally: "' + content.slice(0,600) + '"', 'Improve text clarity and professionalism. Keep similar length. Return only the improved text.');
      } else if (type === 'shorten') {
        result = await ai('Make this 50% shorter: "' + content.slice(0,600) + '"', 'Shorten text while keeping key points. Return only the shortened version.');
      } else if (type === 'expand') {
        result = await ai('Expand this with more detail: "' + content.slice(0,400) + '"', 'Expand text with relevant details. Return only the expanded version.');
      } else if (type === 'continue') {
        const r = await ai('Continue this naturally: "' + content.slice(-300) + '"', 'Continue the text naturally. 2-3 sentences max. Return only the continuation.');
        if (r) setContent(prev => prev + '\n\n' + r);
        setAiL(''); return;
      }
      setAiR(result);
    } finally { setAiL(''); }
  };

  const inp = { width:'100%', background:'transparent', border:'none', borderBottom:'1px solid #1e1b4b', outline:'none', color:'white', fontFamily:'Inter', caretColor:'#6366f1', transition:'border-color 0.2s' };

  return (
    <div style={{ minHeight:'100vh', background:'#080810', display:'flex', flexDirection:'column' }}>
      <div style={{ padding:'14px 20px', borderBottom:'1px solid #1e1b4b', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <button onClick={onBack} style={{ color:'#a5b4fc', background:'none', border:'none', cursor:'pointer', fontSize:'14px', fontFamily:'Inter' }}>← Back</button>
        <select value={template} onChange={e => setTemplate(e.target.value)} style={{ background:'#0e0c1f', border:'1px solid #1e1b4b', borderRadius:'8px', padding:'6px 10px', color:'#a5b4fc', fontSize:'12px', outline:'none', fontFamily:'Inter', cursor:'pointer' }}>
          {TEMPLATES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <div style={{ display:'flex', gap:'6px' }}>
          <button onClick={exportDoc} style={{ padding:'7px', borderRadius:'7px', background:'none', border:'none', cursor:'pointer', color:'#312e81' }}><Download size={14}/></button>
          <button onClick={() => onSave({ id: doc?.id||crypto.randomUUID(), title: title||'Untitled', content, template, wordCount: words, createdAt: doc?.createdAt||Date.now(), updatedAt: Date.now() })}
            style={{ padding:'7px 14px', borderRadius:'8px', background:'#6366f1', border:'none', color:'white', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Inter' }}>Save</button>
        </div>
      </div>
      <div style={{ flex:1, overflow:'auto', padding:'20px' }}>
        <div style={{ maxWidth:'640px', margin:'0 auto' }}>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Document title…"
            style={{ ...inp, fontSize:'22px', fontWeight:'700', paddingBottom:'12px', marginBottom:'16px', display:'block' }}
            onFocus={e => e.target.style.borderColor='#6366f1'} onBlur={e => e.target.style.borderColor='#1e1b4b'}/>
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Start writing…" rows={14}
            style={{ width:'100%', background:'transparent', border:'none', outline:'none', resize:'none', fontSize:'15px', lineHeight:'1.8', color:'#c7d2fe', fontFamily:'Inter', caretColor:'#6366f1' }}
            autoFocus={!doc}/>
          <div style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderTop:'1px solid #1e1b4b', marginBottom:'20px' }}>
            <span style={{ fontSize:'11px', color:'#312e81' }}>{words} words · {content.length} chars</span>
          </div>
          <div style={{ background:'#0e0c1f', border:'1px solid #1e1b4b', borderRadius:'12px', padding:'14px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'12px' }}>
              <Sparkles size={13} style={{ color:'#6366f1' }}/>
              <span style={{ fontSize:'11px', fontWeight:'700', color:'#a5b4fc', textTransform:'uppercase', letterSpacing:'0.08em' }}>AI ASSISTANT</span>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
              {[{k:'improve',l:'✦ Improve'},{k:'shorten',l:'✦ Shorten'},{k:'expand',l:'✦ Expand'},{k:'continue',l:'✦ Continue'}].map(({k,l}) => (
                <button key={k} onClick={() => runAI(k)} disabled={!content.trim() || !!aiLoad}
                  style={{ display:'flex', alignItems:'center', gap:'5px', padding:'6px 12px', borderRadius:'20px', border:`1px solid ${aiLoad===k?'#6366f1':'#1e1b4b'}`, background:aiLoad===k?'#6366f115':'transparent', color:aiLoad===k?'#a5b4fc':'#4c4891', fontSize:'12px', cursor: content.trim()&&!aiLoad?'pointer':'not-allowed', fontFamily:'Inter', opacity:!content.trim()||!!aiLoad?0.5:1 }}>
                  {aiLoad===k ? <Loader size={10} style={{ animation:'spin 1s linear infinite' }}/> : null}{l}
                </button>
              ))}
            </div>
            {aiResult && (
              <div style={{ marginTop:'12px', padding:'12px', borderRadius:'10px', background:'#6366f110', border:'1px solid #6366f125' }}>
                <p style={{ fontSize:'13px', color:'#c7d2fe', lineHeight:'1.7', whiteSpace:'pre-wrap', marginBottom:'10px' }}>{aiResult}</p>
                <div style={{ display:'flex', gap:'8px' }}>
                  <button onClick={() => { setContent(aiResult); setAiR(''); }} style={{ padding:'5px 12px', borderRadius:'7px', background:'#6366f1', border:'none', color:'white', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Inter' }}>Apply</button>
                  <button onClick={() => setAiR('')} style={{ padding:'5px 10px', borderRadius:'7px', background:'transparent', border:'1px solid #1e1b4b', color:'#312e81', fontSize:'12px', cursor:'pointer', fontFamily:'Inter' }}>Dismiss</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
