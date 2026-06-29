import { useEffect, useState, useCallback } from 'react';
import { supabase, type Calculation } from '../lib/supabase';

export function useCalculations() {
  const [calcs, setCalcs] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('calculations')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setCalcs(data as Calculation[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = useCallback(async (id: string) => {
    const { error } = await supabase.from('calculations').delete().eq('id', id);
    if (!error) setCalcs((c) => c.filter((x) => x.id !== id));
    return !error;
  }, []);

  return { calcs, loading, reload: load, remove };
}
