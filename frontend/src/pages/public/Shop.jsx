import React,{useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Grid2X2,List,SlidersHorizontal,X} from 'lucide-react';
import {productService} from '../../services/productService';
import {sections,showcaseBrands,spriteCells,sectionImages,brandLabel} from '../../utils/catalog';
import {productCount} from '../../utils/arCount';

const SectionImage=({slug})=>{const i=spriteCells.indexOf(slug);if(i>=0)return <i style={{backgroundPosition:(i%3*50)+'% '+(Math.floor(i/3)*50)+'%'}}/>;return <i style={{backgroundImage:`url(${sectionImages[slug]||'/placeholder.svg'})`,backgroundSize:'cover',backgroundPosition:'center'}}/>;};
import {indexProduct,matches,sortItems,filterKeys,toggled,facetLabel} from '../../utils/shopCatalog';
import {StoreContent} from '../../utils/storeInfo';
import {toWhatsAppUrl} from '../../utils/whatsapp';
import {shopCopy} from '../../i18n/shop';
import ShopFilters from '../../components/product/ShopFilters';
import ShopItem from '../../components/product/ShopItem';
import ProductComparison from '../../components/product/ProductComparison';
import useLangStore from '../../store/useLangStore';
import {useFilledSections,useFilledBrands,rememberSections,hasSection,hasBrand} from '../../store/useCatalogSections';
import './shop.css';

const PAGE_SIZE=24;
export default function Shop(){
  const {language}=useLangStore(),t=shopCopy[language]||shopCopy.en,col={ar:1,en:2,tr:3}[language]||2;
  const content=useContext(StoreContent);
  const [q,setQ]=useSearchParams(),section=q.get('category')||'',list=q.get('view')==='list';
  const title=sections.find(row=>row[0]===section)?.[col] || (q.get('offers')==='1'?t.deals:t.shop);
  const [load,setLoad]=useState({status:'loading',items:[]}),[attempt,retry]=useState(0);
  const [compared,setCompared]=useState([]),[draft,setDraft]=useState(null);
  const dialog=useRef(null);
  const filled=useFilledSections(),brandsWithProducts=useFilledBrands();
  useEffect(()=>{
    const controller=new AbortController();
    productService.getProducts({catalog:1},{signal:controller.signal,timeout:15000}).then(result=>{
      if(!Array.isArray(result.data))throw Error('Invalid catalog response');
      if(!controller.signal.aborted)setLoad({status:'ready',items:result.data});rememberSections(result.data);
    }).catch(()=>{if(!controller.signal.aborted)setLoad({status:'error',items:[]});});
    return ()=>controller.abort();
  },[attempt]);
  useEffect(()=>{
    const prev=document.title, meta=document.querySelector('meta[name="description"]')||document.head.appendChild(document.createElement('meta'));
    const old=meta.content;meta.name='description';meta.content=title+' · '+t.description;document.title=title+' | ARAM Telecom';
    return ()=>{document.title=prev;meta.content=old};
  },[title,t]);
  const indexed=useMemo(()=>load.items.map(p=>indexProduct(p,language)).filter(i=>i.category),[load.items,language]);
  const items=useMemo(()=>indexed.filter(i=>!section||i.category===section),[indexed,section]);
  const results=useMemo(()=>sortItems(items.filter(i=>matches(i,q)),q.get('sort')),[items,q]);
  const pages=Math.max(1,Math.ceil(results.length/PAGE_SIZE)),page=Math.min(pages,Math.max(1,parseInt(q.get('page'),10)||1)),offset=(page-1)*PAGE_SIZE;
  const brands=useMemo(()=>new Map([...showcaseBrands.map(([en,k,ar])=>[k,language==='ar'?ar:en]),...items.filter(i=>i.brand&&!showcaseBrands.some(([,k])=>k===i.brand.toLowerCase())).map(i=>[i.brand.toLowerCase(),brandLabel(i.brand,language)])]),[items,language]);
  function change(key,val){const p=new URLSearchParams(q);if(key!=='page')p.delete('page');if(val)p.set(key,val);else p.delete(key);setQ(p);}
  function clear(){const p=new URLSearchParams(q);[...filterKeys,'page'].forEach(k=>p.delete(k));setQ(p);}
  const compare=useCallback(p=>setCompared(prev=>prev.some(x=>x._id===p._id)?prev.filter(x=>x._id!==p._id):[...prev,p].slice(0,2)),[]);
  function openSheet(){setDraft(new URLSearchParams(q));dialog.current.showModal();}
  function closeSheet(){dialog.current.close();setDraft(null);}
  const chips=[...q].filter(([k])=>filterKeys.includes(k));
  return <section className="shop-page"><div className="shop-wrap"><nav className="shop-crumb" aria-label={t.home}><Link to="/">{t.home}</Link> / <Link to="/shop">{t.shop}</Link>{section&&' / '+title}</nav>
    <header className="shop-heading"><h1>{title}</h1>{load.status==='ready'&&<span>{productCount(items.length,language,t.products)}</span>}</header>
    <nav className="shop-circles" aria-label={t.categories}>{[['',t.all,t.all,t.all],...sections.filter(row=>row[0]===section||hasSection(filled,row[0]))].map((row)=><Link key={row[0]} to={row[0]?'/shop?category='+row[0]:'/shop'} aria-current={section===row[0]?'page':undefined}><SectionImage slug={row[0]}/>{row[col]}</Link>)}</nav>
    {(!section||section==='phones')&&<nav className="shop-brandstrip" aria-label={t.brands}>{showcaseBrands.filter(([,k])=>hasBrand(brandsWithProducts,k)||q.getAll('brand').includes(k)).map(([en,k,ar])=><button key={k} aria-pressed={q.getAll('brand').includes(k)} onClick={()=>setQ(toggled(q,'brand',k))}>{language==='ar'?ar:en}</button>)}</nav>}
    <div className="shop-layout"><aside className="shop-sidebar"><h2>{t.filters}</h2><ShopFilters items={items} q={q} commit={setQ} t={t} brands={brands}/></aside>
    <section className="shop-results" aria-label={t.products}><div className="shop-tools">
    <button className="shop-mobile" onClick={openSheet}><SlidersHorizontal size={16}/>{t.filters}</button>
    <select aria-label={t.sort} value={q.get('sort')||'newest'} onChange={e=>change('sort',e.target.value)}>{['newest','asc','desc','sales','discount'].map(k=><option key={k} value={k}>{t[k]}</option>)}</select>
    <div className="shop-views">{[[false,Grid2X2],[true,List]].map(([v,Icon])=><button aria-label={v?t.list:t.grid} aria-pressed={v===list} key={String(v)} onClick={()=>change('view',v?'list':null)}>{React.createElement(Icon,{size:18})}</button>)}</div></div>
    {chips.length>0 && <div className="shop-chips">{chips.map(([k,v])=><button key={k+v} onClick={()=>setQ(toggled(q,k,v))}>{t[k]}: {facetLabel(t,k,v,brands)} <X size={13}/></button>)}<button onClick={clear}>{t.clear}</button></div>}
    {compared.length>0&&<ProductComparison items={compared} language={language} clear={()=>setCompared([])}/>}
    {load.status==='loading'?<div className="shop-grid" role="status" aria-label={t.loading}>{Array.from({length:8},(_,i)=><i key={i} className="shop-skeleton"/>)}</div>:
    load.status==='error'?<div className="shop-state" role="alert">{t.error}<button onClick={()=>{setLoad({status:'loading',items:[]});retry(n=>n+1)}}>{t.retry}</button></div>:<>
    <p role="status">{t.showing} {Math.min(PAGE_SIZE,results.length-offset)} {t.of} {productCount(results.length,language,t.products)}</p>
    {!results.length?<div className="shop-state"><p>{t.empty}</p><p>{t.notFoundAsk}</p><a className="shop-ask" href={toWhatsAppUrl(content?.contactInfo?.whatsapp,[t.askMessage,(q.get('search')||'').trim()||title].join(' '))} target="_blank" rel="noreferrer">{t.askWhatsapp}</a><button onClick={clear}>{t.clear}</button></div>:<div className={'shop-grid'+(list?' shop-list':'')}>{results.slice(offset,offset+PAGE_SIZE).map(item=><ShopItem key={item.p._id} item={item} t={t} selected={compared.some(p=>p._id===item.p._id)} locked={compared.length===2} toggle={compare} whatsapp={content?.contactInfo?.whatsapp}/>)}</div>}
    {pages>1&&<nav className="shop-pages"><button disabled={page===1} onClick={()=>change('page',page-1)}>{t.previous}</button><b>{page} / {pages}</b><button disabled={page===pages} onClick={()=>change('page',page+1)}>{t.next}</button></nav>}</>}
    </section></div>
    <dialog ref={dialog} className="shop-sheet" aria-label={t.filters} onClose={()=>setDraft(null)}><header><h2>{t.filters}</h2><button aria-label={t.close} onClick={closeSheet}><X/></button></header>{draft && <ShopFilters items={items} q={draft} commit={setDraft} t={t} brands={brands}/>}<button className="shop-buy" onClick={()=>{setQ(draft);closeSheet()}}>{t.apply}</button></dialog>
  </div></section>;
}
