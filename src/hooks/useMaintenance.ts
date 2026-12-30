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

    // Defer Realtime WebSocket handshake until after initial LCP & REST queries settle
    let channel: ReturnType<typeof supabase.channel> | null = null;
    const wsTimer = window.setTimeout(() => {
      if (!active) return;
      channel = supabase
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
    }, 3500);

    return () => {
      active = false;
      window.clearTimeout(wsTimer);
      window.removeEventListener('maintenanceUpdated', onLocalUpdate);
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  return { settings, loading, refresh };
}
