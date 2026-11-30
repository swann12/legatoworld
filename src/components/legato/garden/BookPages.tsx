import { useEffect,useState } from 'react';
import { ArrowLeft,ArrowRight,ArrowUp,ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { PageTitle,Lead,Row,PrimaryButton,TextLink,OutlineButton,Field,TextArea,Spec,SectionLabel } from '@/components/legato/ds';
import { Button } from '@/components/ui/button';
import { useGarden,readBookSelection,writeBookSelection } from '@/lib/garden/use-garden';
import { memoryBookPages,memoryDate,memoryKind } from '@/lib/memory-garden';
import { useActiveSpace } from '@/lib/use-active-space';
import { GardenShell,Photo } from './MemoryPages';
function useBook(){const g=useGarden();const [ids,setIds]=useState<string[]|null>(null);useEffect(()=>setIds(readBookSelection()),[g.person?.id]);const selected=ids===null?g.memories:ids.flatMap(id=>{const m=g.memories.find(x=>x.id===id);return m?[m]:[];});const select=(next:string[])=>{setIds(next);writeBookSelection(next);};return {...g,ids,selected,select};}
export function BookHome(){
 const g=useBook();const [mode,setMode]=useState<'choose'|'order'|null>(null);const [editing,setEditing]=useState<string|null>(null);const [text,setText]=useState('');
 const move=(i:number,delta:number)=>{const ids=g.selected.map(m=>m.id);const target=i+delta;if(target<0||target>=ids.length)return;[ids[i],ids[target]]=[ids[target],ids[i]];g.select(ids);};
 return <GardenShell><PageTitle className="gd-title">Un livre<br/><em>pour elle.</em></PageTitle><Lead className="gd-lead">Ses souvenirs, imprimés et reliés. En quatre étapes, à votre rythme.</Lead><div className="mt-6"><Row title="Choisir les souvenirs" subtitle={`${g.selected.length} choisis`} onClick={()=>setMode(mode==='choose'?null:'choose')}/><Row title="L'ordre et les textes" subtitle="Ses souvenirs, dans l’ordre que vous souhaitez" onClick={()=>setMode(mode==='order'?null:'order')}/><Row title="L'aperçu" subtitle="Feuilleter le livre" to="/care/garden/livre/apercu"/><Row title="Commander" subtitle="Format, nombre d’exemplaires" to="/care/garden/livre/commande"/></div>
 {mode&&<section className="mt-5" aria-label={mode==='choose'?'Choisir les souvenirs':'L’ordre et les textes'}>{(mode==='choose'?g.memories:g.selected).map((m,i)=><div className="gd-book-line" key={m.id}>{mode==='choose'&&<input type="checkbox" aria-label={`Inclure ${m.title||m.body}`} checked={g.selected.some(x=>x.id===m.id)} onChange={e=>g.select(e.target.checked?[...g.selected.map(x=>x.id),m.id]:g.selected.filter(x=>x.id!==m.id).map(x=>x.id))}/>}<span className="gd-name">{m.title||m.body?.slice(0,50)}</span>{mode==='order'&&<><Button variant="ghost" size="icon" aria-label={`Monter ${m.title}`} disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={16}/></Button><Button variant="ghost" size="icon" aria-label={`Descendre ${m.title}`} disabled={i===g.selected.length-1} onClick={()=>move(i,1)}><ArrowDown size={16}/></Button><TextLink onClick={()=>{setEditing(m.id);setText(m.body||'');}}>Texte</TextLink></>}</div>)}{editing&&<form className="gd-form" onSubmit={async e=>{e.preventDefault();const m=g.memories.find(m=>m.id===editing);if(!m)return;try{await g.change(m,{body:text});setEditing(null);toast.success('C’est gardé.');}catch(e){toast.error((e as Error).message);}}}><TextArea label="Les mots du souvenir" value={text} onChange={e=>setText(e.target.value)}/><OutlineButton type="submit">Garder ces mots</OutlineButton></form>}</section>}
 <div className="gd-actions"><PrimaryButton to="/care/garden/livre/apercu">Continuer : l'aperçu</PrimaryButton></div></GardenShell>;
}
export function BookPreview(){
 const g=useBook();const {kind}=useActiveSpace();const animal=kind==='animal';
 const [view,setView]=useState(0);
 const n=g.selected.length;const pages=memoryBookPages(n);const views=n+1;
 const m=view>0?g.selected[view-1]:undefined;
 const years=[g.person?.birthday?.slice(0,4),g.person?.deathDate?.slice(0,4)].filter(Boolean).join(' – ');
 return <GardenShell back="/care/garden/livre" backLabel={animal?'Un livre pour lui':'Un livre pour elle'}>
  <PageTitle className="gd-title">L’<em>aperçu.</em></PageTitle>
  <Lead className="gd-lead">Feuilletez-le avant de le commander. Tout reste modifiable.</Lead>
  <section className="gd-book" aria-label="Aperçu du livre">
   {m?<div className="gd-book-spread">
     <div className="gd-book-page">{m.imageDataUrl?<img src={m.imageDataUrl} alt={m.title||'Un souvenir'}/>:<p className="gd-book-title">{m.title||memoryKind(m)}</p>}</div>
     <div className="gd-book-page"><p className="gd-book-quote">{m.body?`« ${m.body} »`:m.title||'Un souvenir'}</p><p className="gd-book-date">{memoryDate(m)}</p></div>
    </div>
   :<div className="gd-book-cover"><span className="gd-book-mono">Legato</span><span className="gd-book-who"><span className="gd-book-name">{g.name}</span>{years&&<span className="gd-book-mono">{years}</span>}</span></div>}
   <span className="gd-book-cap gd-book-cap-l">{m?`Pages ${view*2} et ${view*2+1}`:'Couverture'}</span>
   <span className="gd-book-cap gd-book-cap-r">{m?`${view*2}–${view*2+1}`:'1'} / {pages}</span>
  </section>
  <div className="gd-book-pager">
   <button type="button" aria-label="Page précédente" disabled={view===0} onClick={()=>setView(view-1)}><ArrowLeft size={15} strokeWidth={1.2}/></button>
   {views<=9&&<span className="gd-book-dots" aria-hidden>{Array.from({length:views},(_,i)=><span key={i} className={i===view?'on':''}/>)}</span>}
   <button type="button" aria-label="Page suivante" disabled={view>=views-1} onClick={()=>setView(view+1)}><ArrowRight size={15} strokeWidth={1.2}/></button>
  </div>
  <SectionLabel accent className="gd-book-label">Le livre</SectionLabel>
  <Spec items={[{label:'Format',value:'21 × 21 cm, couverture rigide'},{label:'Pages',value:`${pages}, avec ${n} souvenir${n>1?'s':''}`},{label:'Prix',value:'Affiché avant le paiement'}]}/>
  <div className="gd-actions gd-book-actions"><PrimaryButton to="/care/garden/livre/commande">Commander</PrimaryButton><TextLink to="/care/garden/livre">Modifier l'ordre</TextLink></div>
 </GardenShell>;
}
export function BookOrder(){const [copies,setCopies]=useState(2);const [address,setAddress]=useState('');return <GardenShell back="/care/garden/livre/apercu" backLabel="L’aperçu"><PageTitle className="gd-title">Commander<br/><em>le livre.</em></PageTitle><Spec className="mt-6" items={[{label:'Format',value:'21 × 21 cm, couverture rigide'},{label:'Exemplaires',value:<input type="number" aria-label="Exemplaires" min={1} max={100} value={copies} onChange={e=>setCopies(Math.max(1,Math.min(100,Number(e.target.value))))} className="w-16 bg-transparent"/>},{label:'Livraison',value:'chez vous'},{label:'Prix',value:'affiché avant le paiement'}]}/><form className="gd-form" onSubmit={e=>{e.preventDefault();toast.info('Aucun prestataire d’impression n’est connecté. Aucun paiement ni commande ne sera lancé.');}}><Field label="Adresse de livraison" value={address} onChange={e=>setAddress(e.target.value)} placeholder="Votre adresse"/><Lead>La commande et le paiement ne sont pas encore disponibles.</Lead><div><PrimaryButton type="submit">Continuer vers le paiement</PrimaryButton></div></form></GardenShell>;}
