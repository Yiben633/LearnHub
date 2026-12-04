import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Route tests wait for Vite's first import of lazy screens and React's Suspense reveal.
configure({ asyncUtilTimeout: 8000 });

afterEach(cleanup);
