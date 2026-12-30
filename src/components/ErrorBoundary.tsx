import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is intentionally handled via the friendly fallback UI without leaking internal stack traces.
  }

  private handleReload = (): void => {
    this.setState({ hasError: false });
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F7F8FA] text-[#0B192C] flex items-center justify-center p-6"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#0B192C]/12 shadow-lg p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0B192C] text-[#DBB55F] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold">حدث خطأ غير متوقع</h1>
            <p className="text-sm text-[#4A5A6F] leading-relaxed">
              نعتذر عن هذا الخلل المؤقت. يمكنك إعادة تحميل الصفحة للعودة إلى فضاء المعرفة بأمان دون فقدان بياناتك المحفوظة.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة تحميل الموقع
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
