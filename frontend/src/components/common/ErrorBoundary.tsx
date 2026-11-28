import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-3xl border border-stone-200 shadow-md text-center space-y-4 animate-in fade-in">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-[#D9383A] flex items-center justify-center font-black text-2xl border border-red-100">
            !
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-stone-900 tracking-tight">
              Đã xảy ra lỗi khi tải trang này
            </h2>
            <p className="text-xs text-stone-500 leading-relaxed max-w-sm mx-auto">
              Hệ thống đã ghi nhận sự cố ({this.state.error?.message || 'Lỗi không xác định'}). Bạn có thể quay lại thực đơn hoặc tải lại trang.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = '/';
              }}
              className="cursor-pointer px-5 py-2.5 bg-[#D9383A] hover:bg-[#c42f31] text-white font-bold rounded-xl text-xs transition shadow-sm"
            >
              Quay lại thực đơn
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl text-xs transition border border-stone-200"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
