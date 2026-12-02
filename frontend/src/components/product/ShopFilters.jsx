import React,{useEffect,useMemo,useRef,useState} from 'react';
import {facets,matches,toggled,facetLabel} from '../../utils/shopCatalog';
import useCurrencyStore from '../../store/useCurrencyStore';

function PriceRange({bounds,q,commit,t}){
  const [lo,hi]=bounds, symbol=useCurrencyStore(s=>s.symbol);
  const clamp=(n)=>Math.max(lo,Math.min(hi,n));
  const a=clamp(Number(q.get('min')??lo)), b=Math.max(a,clamp(Number(q.get('max')??hi)));
  const [pair,setPair]=useState([a,b]),timer=useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function change(i,value,immediate=false){
    const n=clamp(Number(value)),next=i===0?[Math.min(n,pair[1]),pair[1]]:[pair[0],Math.max(n,pair[0])];
    setPair(next);clearTimeout(timer.current);const publish=()=>{
      const p=new URLSearchParams(q);p.delete('page');
      next.forEach((x,j)=>{const k=j?'max':'min';if(x===bounds[j])p.delete(k);else p.set(k,String(x))});commit(p);
    };if(immediate || window.matchMedia('(max-width:800px)').matches)publish();else timer.current=setTimeout(publish,220);
  }
  const pct=x=>(x-lo)*100/(hi-lo||1);
  return <><div className="shop-track"><i style={{insetInlineStart:pct(pair[0])+'%',insetInlineEnd:(100-pct(pair[1]))+'%'}}/>
    {pair.map((v,i)=><input key={i} type="range" min={lo} max={hi} step="0.01" disabled={lo===hi} value={v} aria-label={i?t.max:t.min} style={{zIndex:i===0&&v===hi?3:2}} onChange={e=>change(i,e.target.value)}/>)}</div>
    <div className="shop-numbers">{pair.map((v,i)=><label key={i}>{i?t.max:t.min} ({symbol})<input key={v} type="number" min={lo} max={hi} step="0.01" defaultValue={v} onBlur={e=>change(i,e.target.value || bounds[i],true)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>)}</div></>;
}
export default function ShopFilters({items,q,commit,t,brands}){
  const counts=useMemo(()=>Object.fromEntries(facets.map(k=>{
    const map=new Map();
    items.forEach(item=>item.tags[k].forEach(v=>map.set(v,(map.get(v)||0)+(matches(item,q,k)?1:0))));
    if(k==='condition')for(const v of ['new','used'])if(!map.has(v))map.set(v,0);
    if(k==='installment'||k==='offers')if(!map.has('1'))map.set('1',0);
    q.getAll(k).forEach(v=>{if(!map.has(v))map.set(v,0)});
    return [k,map];})),[items,q]);
  const bounds=useMemo(()=>items.length?items.reduce(([a,b],p)=>[Math.min(a,p.price),Math.max(b,p.price)],[Infinity,-Infinity]):[0,0],[items]);
  return <div className="shop-facets"><details open><summary>{t.price}</summary><PriceRange key={q.toString()+bounds.join(':')} bounds={bounds} q={q} commit={commit} t={t}/></details>
    {facets.map(k=><details key={k} open={k==='brand'||k==='storage'}><summary>{t[k]}</summary>{!counts[k].size && <small>—</small>}
      {Array.from(counts[k],([v,n])=><label key={v}><input type="checkbox" checked={q.getAll(k).includes(v)} onChange={()=>commit(toggled(q,k,v))}/>
        {k==='color' && <i className="shop-swatch" style={{backgroundColor:CSS.supports('color',v)?v:undefined}}/>}
        {facetLabel(t,k,v,brands)} <small>{n}</small></label>)}</details>)}</div>;
}
