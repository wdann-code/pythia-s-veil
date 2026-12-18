import {deck} from './daily';
import type {View} from './experience';

// Keep the return destination in the URL. A detail opened from the hall
// (solo) returns to the same wall, while a grid detail returns to its slot.
export type Layer='overview'|'hall'|'detail'|'solo';
export function archiveLocation(view:string){
  const match=/^archive\/(overview|hall|detail|solo)\/(0|[1-9]\d?)(?:\/(\d{4}-\d{2}-\d{2}))?$/.exec(view);
  if(!match || !deck[Number(match[2])]) return null;
  const layer=match[1] as Layer;
  const detail=layer==='detail'||layer==='solo';
  if(match[3] && !detail) return null;
  return {layer,index:Number(match[2]),date:match[3],detail};
}
export function archiveView(layer:Layer,index:number,date?:string):View {
  const position=Math.max(0,Math.min(deck.length-1,index));
  return `archive/${layer}/${position}${date ? '/'+date : ''}`;
}
export function restoreArchive(previous:View,target:View):View {
  const from=archiveLocation(previous),to=archiveLocation(target);
  if(from?.layer==='detail' && to?.layer==='overview') return archiveView('overview',from.index);
  if(from?.layer==='solo' && (target==='archive' || to?.layer==='hall')) return archiveView('hall',from.index);
  return target;
}
export function swipeStep(dx:number,dy:number,ms:number,width:number) {
  const distance=Math.abs(dx);
  if(distance<=8 || distance<=Math.abs(dy)*1.2) return 0;
  if(distance<width*.2 && distance/Math.max(1,ms)<.45) return 0;
  return dx<0 ? 1 : -1;
}
