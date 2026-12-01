import { Component, type PropsWithChildren } from 'react';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

export class AppErrorBoundary extends Component<
  PropsWithChildren,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-3xl px-4 py-12">
          <PageIntro
            title="Đã xảy ra lỗi"
            description={<span role="alert">Tải lại trang để thử lại.</span>}
          >
            <Button onClick={() => window.location.reload()}>
              Tải lại trang
            </Button>
          </PageIntro>
        </main>
      );
    }

    return this.props.children;
  }
}
