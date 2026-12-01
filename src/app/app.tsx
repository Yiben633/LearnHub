import { PageIntro } from '@/components/common/page-intro';
import { AuthProvider } from '@/features/auth/auth-provider';
import type { AuthService } from '@/features/auth/services/auth-service';

import { AppProviders } from './providers/app-providers';
import { AppRoutes } from './router/app-routes';

interface AppProps {
  environmentIssues: readonly string[];
  authService?: AuthService | null;
  recoveryEnabled?: boolean;
}

export function App({
  environmentIssues,
  authService,
  recoveryEnabled,
}: AppProps) {
  if (environmentIssues.length > 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div role="alert">
          <PageIntro
            title="Cấu hình LearnHub chưa hợp lệ"
            description="Vui lòng liên hệ quản trị viên để cập nhật cấu hình Supabase."
          >
            <ul className="min-w-0 list-disc space-y-2 pl-5 wrap-anywhere">
              {environmentIssues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </PageIntro>
        </div>
      </main>
    );
  }

  return (
    <AppProviders>
      <AuthProvider service={authService} recoveryEnabled={recoveryEnabled}>
        <AppRoutes />
      </AuthProvider>
    </AppProviders>
  );
}
