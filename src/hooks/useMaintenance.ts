import { useState, useEffect, useCallback } from 'react';
import {
  supabase,
  getMaintenanceSettings,
  DEFAULT_MAINTENANCE_SETTINGS,
  type MaintenanceSettings,
} from '@/lib/supabase';

export function useMaintenance() {
  const [settings, setSettings] = useState<MaintenanceSettings>(DEFAULT_MAINTENANCE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await getMaintenanceSettings();
      setSettings(data);
    } catch {
      // Fail open when table is missing or offline so site stays accessible
      setSettings(DEFAULT_MAINTENANCE_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getMaintenanceSettings();
        if (active) setSettings(data);
      } catch {
        if (active) setSettings(DEFAULT_MAINTENANCE_SETTINGS);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    const onLocalUpdate = (e: Event) => {
      const custom = e as CustomEvent<MaintenanceSettings>;
      if (custom.detail && active) {
        setSettings({ ...DEFAULT_MAINTENANCE_SETTINGS, ...custom.detail });
      } else {
        load();
      }
    };

    window.addEventListener('maintenanceUpdated', onLocalUpdate);

    // Subscribe to realtime changes from Supabase so visitors see updates immediately
    const channel = supabase
      .channel('maintenance_settings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'maintenance_settings',
          filter: 'id=eq.global',
        },
        (payload) => {
          if (!active) return;
          if (payload.new && typeof payload.new === 'object') {
            setSettings({
              ...DEFAULT_MAINTENANCE_SETTINGS,
              ...(payload.new as Partial<MaintenanceSettings>),
            });
          } else {
            load();
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      window.removeEventListener('maintenanceUpdated', onLocalUpdate);
      supabase.removeChannel(channel);
    };
  }, []);

  return { settings, loading, refresh };
}
