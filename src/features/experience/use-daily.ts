import { favorites, starPrefix, type Favorites } from '@/adapters/favorites';
import type { Threefold } from '@/domain/threefold';
import {archiveLocation,archiveView,restoreArchive} from '@/domain/archive';
import {deck} from '@/domain/daily';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { dailyRepository, type Library, type Resolution } from '@/adapters/daily';
import type { NavigationPort } from '@/adapters/platform/navigation';
import type { Day, Theme } from '@/domain/daily';
import type { View } from '@/domain/experience';

const empty: Library = {records: [], invalid: [], unavailable: false};
type Issue = Exclude<Resolution['status'], 'existing'|'saved'|'unsaved'> | 'restored';
type Draft = { date: string; theme: Theme };

type Recovery = {candidate: Day} | {restoredId: string} | null;

// Once another tab has saved this date, the old retry must never reappear.
function reconcile(pending: Recovery, data: Library): Recovery {
  if (!pending || !('candidate' in pending)) return pending;
  const saved = data.records.find(day => day.date === pending.candidate.date);
  if (!saved) return pending;
  return saved.id === pending.candidate.id ? null : {restoredId: saved.id};
}

export function useDaily(view: View, navigation: NavigationPort, restore: (view: View) => void) {
  const previousView=useRef(view);
  const [library, setLibrary] = useState(empty);
  const [album, setAlbum] = useState<Favorites>({records:[],damaged:false});
  const [starFailed, setStarFailed] = useState(false);
  const [today, setToday] = useState('');
  const [theme, setTheme] = useState<Theme>('open');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [recovery, setRecovery] = useState<Recovery>(null);
  const unsaved = recovery && 'candidate' in recovery ? recovery.candidate : null;
  // A failed index read must not erase an already verified reading or unlock the archive.
  const [verified, setVerified] = useState<Day[]>([]);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [lastViewed,setLastViewed] = useState<string>();
  const [covered, setCovered] = useState<string | null>(null);
  const [turned, setTurned] = useState(false);
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const todayRef = useRef('');
  const invalidate = useCallback(() => { generation.current++; }, []);
  const reveal = useCallback((animate: boolean) => {
    setTurned(animate);
    setCovered(null);
  }, []);

  const refresh = useCallback(() => {
    const data = dailyRepository.list();
    const date = dailyRepository.today();
    todayRef.current = date;
    setLibrary(data);
    const collection = data.unavailable ? {records:[],damaged:false} : favorites.list(data.records);
    setAlbum(collection);
    if (!data.unavailable) {
      setVerified(data.records);
      setRecovery(previous => reconcile(previous, data));
    }
    setToday(date);
    return {date, data, collection};
  }, []);
  const visit = useCallback((target: View) => {
    generation.current++;
    previousView.current=target;
    if (target.startsWith('archive/') && !archiveLocation(target)) setLastViewed(target.split('/')[1]);
    setIssue(null);
    setStarFailed(false);
    setTurned(false);
    setCovered(null);
    restore(target);
  }, [restore]);

  const hasCandidate = useEffectEvent((target: View) =>
    !!unsaved && target === 'reading/'+unsaved.date);
  useEffect(() => {
    function sync(view: View) {
      const {data, date, collection} = refresh();
      const target=restoreArchive(previousView.current,view);
      const location=archiveLocation(target);
      if (location) {
        const {date:day,index}=location;
        if(day && !data.unavailable && !collection.records.some(r=>!r.fromSpread && r.date===day && r.cardId===deck[index].id)) {
          view=archiveView('overview',index);
          navigation.push(view,true);
        } else if (target!==view) {
          view=target;
          navigation.push(view,true);
        }
      } else if (view === 'draw') {
        // A history entry alone cannot restore an unconfirmed intention.
        view = data.records.some(r => r.date === date) ? 'reading/'+date as View : 'selection';
        navigation.push(view, true);
      } else if ((view.startsWith('archive/') || view.startsWith('reading/')) &&
        !(view.startsWith('archive/') ? collection.records.filter(d=>!d.fromSpread) : data.records)
          .some(r => r.date === view.split('/')[1])
        && !data.unavailable && !hasCandidate(view)) {
        view = 'selection';
        navigation.push(view, true);
      }
      visit(view);
    }
    sync(navigation.current());
    const unsubscribe = navigation.subscribe(sync);
    const onStorage = (event: StorageEvent) => { if (!event.key || event.key.startsWith('pv:daily:') || event.key.startsWith(starPrefix)) refresh(); };
    const checkDate = () => { if (dailyRepository.today() !== todayRef.current) refresh(); };
    const timer = window.setInterval(checkDate, 30000);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      invalidate();
      unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [navigation, refresh, visit, invalidate]);

  function go(target: View, replace = false) {
    if (inFlight.current) return;
    navigation.push(target, replace);
    visit(target);
  }
  const archive=archiveLocation(view);
  // A second tab can remove or invalidate the selected date while this detail
  // is open. Keep the same card and history entry, and never change a link on
  // a temporary read failure.
  const expired = archive?.date && !library.unavailable &&
    !album.records.some(day=>!day.fromSpread && day.date===archive.date && day.cardId===deck[archive.index].id);
  const fallback = expired ? archiveView(archive.layer,archive.index) : null;
  useEffect(()=>{
    if (fallback && navigation.current()===view) {
      navigation.push(fallback,true);
      previousView.current=fallback;
      restore(fallback);
    }
  },[fallback,navigation,restore,view]);
  function collapse(){
    if (!archive) {go('archive');return;}
    if (!navigation.backLayer?.()) go(archiveView(archive.layer==='detail'?'overview':'hall',archive.index),true);
  }
  const saved = (date: string) => library.records.find(r => r.date === date);
  const find = (date: string) => saved(date)
    ?? (library.unavailable ? verified.find(day=>day.date===date) : undefined)
    ?? (unsaved?.date === date ? unsaved : undefined);
  const current = find(today);
  const date = view.split('/')[1];
  const history = archive?.detail ? album.records.filter(r=>r.cardId===deck[archive.index].id) : [];
  const record = archive ? (archive.date && !expired
    ? history.find(r=>!r.fromSpread && archive.date===r.date)
    : history.find(r=>r.fromSpread) ?? history[0])
    : date ? (view.startsWith('archive/') ? album.records.find(r=>!r.fromSpread && r.date===date) : find(date)) : undefined;

  function starred(id:string) {
    return album.records.some(entry=>entry.cardId===id);
  }
  function toggleStar(id:string, spread?:Threefold) {
    const active = !starred(id);
    if (active && !spread && !library.records.some(day=>day.cardId===id)) {
      setStarFailed(true);
      return;
    }
    const written = favorites.save(id,active,spread);
    const {collection} = refresh();
    setStarFailed(!written || collection.records.some(day=>day.cardId===id)!==active);
  }
  const superseded = recovery && 'restoredId' in recovery && recovery.restoredId === record?.id;
  const problem = library.unavailable ? 'unavailable' : library.invalid.includes(today) ? 'corrupt' : null;

  function begin() {
    const {data,date} = refresh();
    if (data.records.some(r=>r.date===date) || unsaved?.date === date) {
      go(`reading/${date}`);
    } else if (!data.unavailable && !data.invalid.includes(date)) {
      setDraft({date,theme});
      go('draw');
    }
  }

  async function commit(retry?: Day, slot = 0) {
    const intent = retry ?? draft;
    if (!intent || inFlight.current || (!retry && view !== 'draw')) return;
    const token = generation.current;
    inFlight.current = true;
    setBusy(true);
    const outcome = await dailyRepository.resolve(intent.date, intent.theme, retry, slot);
    inFlight.current = false;
    setBusy(false);
    const {data} = refresh();
    if (outcome.record) {
      const result = outcome.record;
      if (data.unavailable && outcome.status !== 'unsaved') {
        setVerified(previous=>[result,...previous.filter(day=>day.date!==result.date)]);
      }
      setRecovery(outcome.status === 'unsaved' ? reconcile({candidate: result}, data) : null);
      if (generation.current !== token) return;
      if (!retry) {
        go(`reading/${result.date}`, true);
        if (outcome.status !== 'existing') setCovered(result.id);
      }
      setIssue(outcome.status === 'existing' ? 'restored' : null);
    } else if (generation.current === token) {
      setIssue(outcome.status);
    }
  }

  return { archive, collapse, library, album, starred, toggleStar, starFailed, lastViewed, today, current, theme, setTheme, draft, record, busy, begin, commit, go, refresh,
    unsaved: record !== undefined && record === unsaved, covered: record?.id === covered,
    reveal, turned, issue: superseded ? 'restored' : issue ?? (view === 'selection' ? problem : null) };
}
export type Daily = ReturnType<typeof useDaily>;
