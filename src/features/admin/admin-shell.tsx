import { useState } from 'react';
import { Outlet } from 'react-router';

import { Toast } from '@/components/ui/toast';

import { AdminNotice } from './admin-notice';

export function AdminShell() {
  const [notice, setNotice] = useState<{ message: string; version: number }>();
  return (
    <AdminNotice.Provider
      value={(message) =>
        setNotice((previous) => ({
          message,
          version: (previous?.version ?? 0) + 1,
        }))
      }
    >
      <Outlet />
      {notice && (
        <Toast
          key={notice.version}
          title={notice.message}
          open
          onOpenChange={(open) => {
            if (!open)
              setNotice((previous) =>
                previous === notice ? undefined : previous,
              );
          }}
        />
      )}
    </AdminNotice.Provider>
  );
}
