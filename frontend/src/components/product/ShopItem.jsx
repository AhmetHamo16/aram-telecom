import React,{memo} from 'react';
import {Link} from 'react-router-dom';
import {Heart,ShoppingBag,MessageCircle} from 'lucide-react';
import useWishlistStore from '../../store/useWishlistStore';
import useCartStore from '../../store/cartStore';
import useCurrencyStore from '../../store/useCurrencyStore';
import {resolveProductImage} from '../../utils/assets';
import {toWhatsAppUrl} from '../../utils/whatsapp';
import {isUsedCondition} from '../../utils/catalog';

export default memo(function ShopItem({item,t,selected,locked,toggle,whatsapp}){
  const {p,name,brand,price,stock,discount}=item, path='/product/'+encodeURIComponent(p.slug||p._id);
  const saved=useWishlistStore(s=>s.items.some(x=>x._id===p._id)),wish=useWishlistStore(s=>s.toggleItem);
  const add=useCartStore(s=>s.addItem),money=useCurrencyStore(s=>s.formatPrice);
  const options=p.variants?.length||p.availableColors?.length||p.availableSizes?.length;
  const fallback='/aram-18-studio.jpg';
  return <article className="shop-item"><div className="shop-image"><Link to={path}><img src={resolveProductImage(p,fallback)} alt={name} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith(fallback))e.currentTarget.src=fallback}}/></Link>
    <button className="shop-heart" aria-label={t.wish+' · '+name} aria-pressed={saved} onClick={()=>wish(p)}><Heart size={18} fill={saved?'currentColor':'none'}/></button>
    {!!discount && <b className="shop-discount">−{Math.round(discount*100)}%</b>}
    {isUsedCondition(p) && <b className="shop-used">{t.used}</b>}</div>
    <div className="shop-info"><small>{brand}</small><h3><Link to={path}>{name}</Link></h3>
    <div><strong>{money(price)}</strong> {!!discount && <del>{money(p.price)}</del>}</div>
    <small>{stock===0?t.out:stock<=3?t.low:t.in}{p.reviewCount>0 && ' · ★ '+Number(p.rating).toFixed(1)+' ('+p.reviewCount+')'}</small>
    <div className="shop-actions">{options && stock>0?<Link className="shop-buy" to={path}>{t.choose}</Link>:<button className="shop-buy" disabled={!stock} onClick={()=>add({...p,price},1)}><ShoppingBag size={16}/>{t.add}</button>}
    {stock>0 && <a href={toWhatsAppUrl(whatsapp,[name,money(price),new URL(path,location.origin).href].join('\n'))} target="_blank" rel="noreferrer" title={t.whatsapp} aria-label={t.whatsapp}><MessageCircle size={19}/></a>}</div>
    <label><input type="checkbox" checked={selected} disabled={locked&&!selected} onChange={()=>toggle(p)}/> {t.compare}</label></div></article>;
});
