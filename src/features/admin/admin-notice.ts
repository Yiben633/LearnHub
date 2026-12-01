import { createContext, useContext } from 'react';

export const AdminNotice = createContext<(message: string) => void>(() => {});

export function useAdminNotice() {
  return useContext(AdminNotice);
}
