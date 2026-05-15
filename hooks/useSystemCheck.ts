// Powered by OnSpace.AI
import { useState, useCallback } from 'react';
import { getDiskInfo, getVersionConflicts, DiskInfo, ConflictInfo } from '@/services/systemCheckService';

export function useSystemCheck() {
  const [diskInfo, setDiskInfo]           = useState<DiskInfo[]>([]);
  const [conflicts, setConflicts]         = useState<ConflictInfo[]>([]);
  const [loading, setLoading]             = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [disk, conf] = await Promise.all([getDiskInfo(), getVersionConflicts()]);
    setDiskInfo(disk);
    setConflicts(conf);
    setLoading(false);
  }, []);

  return { diskInfo, conflicts, loading, refresh };
}
