import React,{memo} from 'react';
import {Link} from 'react-router-dom';
import {Heart,ShoppingBag,MessageCircle} from 'lucide-react';
import useWishlistStore from '../../store/useWishlistStore';
import useCurrencyStore from '../../store/useCurrencyStore';
import {resolveProductImage} from '../../utils/assets';
import {toWhatsAppUrl} from '../../utils/whatsapp';
import {isUsedCondition} from '../../utils/catalog';
import useLangStore from '../../store/useLangStore';
import useQuickAdd from './QuickAdd';

export default memo(function ShopItem({item,t,selected,locked,toggle,whatsapp}){
  const {p,name,brand,price,stock,discount}=item, path='/product/'+encodeURIComponent(p.slug||p._id);
  const saved=useWishlistStore(s=>s.items.some(x=>x._id===p._id)),wish=useWishlistStore(s=>s.toggleItem);
  const money=useCurrencyStore(s=>s.formatPrice);
  const language=useLangStore(s=>s.language),quick=useQuickAdd(p,language);
  const fallback='/aram-18-studio.webp';
  return <article className="shop-item"><div className="shop-image"><Link to={path}><img src={resolveProductImage(p,fallback)} alt={name} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith(fallback))e.currentTarget.src=fallback}}/></Link>
    <button className="shop-heart" aria-label={t.wish+' · '+name} aria-pressed={saved} onClick={()=>wish(p)}><Heart size={18} fill={saved?'currentColor':'none'}/></button>
    {!!discount && <b className="shop-discount">−{Math.round(discount*100)}%</b>}
    {isUsedCondition(p) && <b className="shop-used">{t.used}</b>}</div>
    <div className="shop-info"><small>{brand}</small><h3><Link to={path}>{name}</Link></h3>
    <div><strong>{money(price)}</strong> {!!discount && <del>{money(p.price)}</del>}</div>
    <small>{stock===0?t.out:stock<=3?t.low:t.in}{p.reviewCount>0 && ' · ★ '+Number(p.rating).toFixed(1)+' ('+p.reviewCount+')'}</small>
    <div className="shop-actions"><button className="shop-buy" disabled={!stock||quick.soldOut} onClick={quick.add} aria-haspopup={quick.needsChoice?'dialog':undefined}><ShoppingBag size={16}/>{t.add}</button>{quick.picker}
    {stock>0 && <a href={toWhatsAppUrl(whatsapp,[name,money(price),new URL(path,location.origin).href].join('\n'))} target="_blank" rel="noreferrer" title={t.whatsapp} aria-label={t.whatsapp}><MessageCircle size={19}/></a>}</div>
    <label><input type="checkbox" checked={selected} disabled={locked&&!selected} onChange={()=>toggle(p)}/> {t.compare}</label></div></article>;
});
