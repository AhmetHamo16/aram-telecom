import {catalogSection,phoneBrand} from './catalog';
import { splitColors } from './colors';
import {getAvailableStock} from './stock';
export function facetLabel(t,key,value,brands){
  if(key==='brand')return brands.get(value)||value;
  if(key==='offers'||key==='installment')return t.yes;
  if(key==='condition'||key==='stock')return t[value]||value;
  return value;
}
export const facets=['brand','storage','ram','color','condition','stock','installment','offers'];
export const filterKeys=[...facets,'min','max','search'];
const uniq=values=>[...new Set(values.filter(v=>v!=null && v!=='').map(v=>String(v).trim()).filter(Boolean))];
export function indexProduct(product,lang){
  const p=product, s=p.specs || {}, variants=p.variants || [];
  const original=Number(p.price), deal=p.salePrice>0 && p.salePrice<original;
  const name=p.name?.[lang] || p.name?.en || (typeof p.name==='string'?p.name:p.sku);
  const brand=phoneBrand(p), price=deal?Number(p.salePrice):original;
  const stock=getAvailableStock(p);
  return {p,name,price,brand,stock,category:catalogSection(p),discount:deal?(original-price)/original:0,
    search:[name,...Object.values(p.name || {}),brand,p.sku].join(' ').toLocaleLowerCase(),
    tags:{brand:uniq([brand.toLowerCase()]),storage:uniq([s.storage,...[...(p.availableSizes||[]),...variants.map(v=>v.size)].filter(v=>/\d\s*(gb|tb|جيجا|تيرا)/i.test(v))]),ram:uniq([s.ram]),
      color:uniq([...splitColors(p.availableColors),...variants.map(v=>v.color)]),condition:uniq([p.condition||s.condition]),stock:[stock>0?'in':'out'],installment:s.installmentAvailable===true?['1']:[],offers:deal?['1']:[]}};
}
export function matches(item,q,skip){
  if(q.has('min') && item.price<Number(q.get('min')) || q.has('max') && item.price>Number(q.get('max')))return false;
  if(!item.search.includes((q.get('search')||'').trim().toLocaleLowerCase()))return false;
  return facets.every(k=>k===skip || !q.has(k) || q.getAll(k).some(v=>item.tags[k].includes(v)));
}
export function sortItems(items,sort){
  const recent=(a,b)=>(Date.parse(b.p.createdAt)||0)-(Date.parse(a.p.createdAt)||0);
  return items.sort((a,b)=>({asc:a.price-b.price,desc:b.price-a.price,sales:(b.p.unitsSold||0)-(a.p.unitsSold||0),discount:b.discount-a.discount}[sort] || recent(a,b) || String(a.p._id).localeCompare(String(b.p._id))));
}
export function toggled(params,key,value){
  const next=new URLSearchParams(params);
  if(next.getAll(key).includes(value))next.delete(key,value);else next.append(key,value);
  next.delete('page');return next;
}
