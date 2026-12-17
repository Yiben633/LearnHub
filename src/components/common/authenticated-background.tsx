import { memo } from 'react';

import './authenticated-background.css';

export const AuthenticatedBackground = memo(function AuthenticatedBackground() {
  return <div className="authenticated-background" aria-hidden="true" />;
});
