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

export function useDaily(view: View, navigation: NavigationPort, restore: (view: View) => void) {
  const previousView=useRef(view);
  const [library, setLibrary] = useState(empty);
  const [today, setToday] = useState('');
  const [theme, setTheme] = useState<Theme>('open');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [unsaved, setUnsaved] = useState<Day | null>(null);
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
    if (!data.unavailable) setVerified(data.records);
    setToday(date);
    return {date, data};
  }, []);
  const visit = useCallback((target: View) => {
    generation.current++;
    previousView.current=target;
    if (target.startsWith('archive/') && !archiveLocation(target)) setLastViewed(target.split('/')[1]);
    setIssue(null);
    setTurned(false);
    setCovered(null);
    restore(target);
  }, [restore]);

  const canRestoreReading = useEffectEvent((target: View, data: Library) =>
    target.startsWith('reading/') && (target === 'reading/'+unsaved?.date ||
      (data.unavailable && verified.some(day => target === 'reading/'+day.date))));
  useEffect(() => {
    function sync(view: View) {
      const {data, date} = refresh();
      const target=restoreArchive(previousView.current,view);
      const location=archiveLocation(target);
      if (location) {
        const {date:day,index}=location;
        if(day && !data.unavailable && !data.records.some(r=>r.date===day && r.cardId===deck[index].id)) {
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
      } else if ((view.startsWith('archive/') || view.startsWith('reading/')) && !data.records.some(r => r.date === view.split('/')[1])
        && !canRestoreReading(view,data)) {
        view = 'selection';
        navigation.push(view, true);
      }
      visit(view);
    }
    sync(navigation.current());
    const unsubscribe = navigation.subscribe(sync);
    const onStorage = (event: StorageEvent) => { if (!event.key || event.key.startsWith('pv:daily:')) refresh(); };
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
    !library.records.some(day=>day.date===archive.date && day.cardId===deck[archive.index].id);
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
  const record = archive ? (archive.detail ? library.records.find(r=>r.cardId===deck[archive.index].id &&
    (!archive.date || expired || archive.date===r.date)) : undefined) : date ? (view.startsWith('archive/') ? saved(date) : find(date)) : undefined;
  const superseded = record && unsaved?.date === record.date && unsaved.id !== record.id;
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
      setUnsaved(outcome.status === 'unsaved' ? result : null);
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

  return { archive, collapse, library, lastViewed, today, current, theme, setTheme, draft, record, busy, begin, commit, go, refresh,
    unsaved: record !== undefined && record === unsaved, covered: record?.id === covered,
    reveal, turned, issue: superseded ? 'restored' : issue ?? (view === 'selection' ? problem : null) };
}
export type Daily = ReturnType<typeof useDaily>;
