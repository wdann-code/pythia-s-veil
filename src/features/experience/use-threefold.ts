import { useCallback, useRef, useState } from 'react';
import { threefoldRepository as repository } from '@/adapters/threefold';
import type { Threefold } from '@/domain/threefold';
import type { View } from '@/domain/experience';

type Session = {result:Threefold; saved:boolean};

export function useThreefold() {
  // Keep the last confirmed reading alive across archive visits even if storage is blocked.
  const memory = useRef<Session | null>(null);
  const pending = useRef(new Map<string,Threefold>());
  const [session,setSession] = useState<Session|null>(null);
  const [returnTo,setReturnTo] = useState<View|null>(null);
  const restoreSession = useCallback((view:View)=>{
    if (!view.startsWith('archive')) setReturnTo(null);
    if (!view.startsWith('threefold/')) return;
    const id=view.split('/')[1];
    const unsaved=pending.current.get(id);
    if (unsaved) {
      memory.current={result:unsaved,saved:false};
    } else if (memory.current?.result.id !== id) {
      const stored=repository.load();
      if (!stored || typeof stored==='string' || stored.id!==id) {
        setSession(null);
        return;
      }
      memory.current={result:stored,saved:true};
    }
    setSession(memory.current);
  },[]);
  function save(result:Threefold) {
    memory.current={result,saved:repository.save(result)};
    if (memory.current.saved) pending.current.delete(result.id);
    else pending.current.set(result.id,result);
    setSession(memory.current);
  }
  function reveal(result:Threefold, count:number, cue:(id:string)=>void) {
    if (memory.current?.result!==result || count<=result.revealed || count>3) return;
    save({...result,revealed:count});
    cue(result.id+'/'+count);
  }
  return {session,save,reveal,restoreSession,returnTo,setReturnTo};
}
export type Oracle = ReturnType<typeof useThreefold>;
