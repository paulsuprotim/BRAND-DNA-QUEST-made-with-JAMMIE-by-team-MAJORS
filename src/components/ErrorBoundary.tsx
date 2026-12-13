import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Brand DNA ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFF4E2] p-6 text-[#1E1412]">
          <div className="max-w-md rounded-3xl border border-[#1E1412]/15 bg-[#FFFCF7] p-8 shadow-xl">
            <p className="font-mono-label text-xs uppercase text-[#D7192F]">Recovery Mode</p>
            <h1 className="mt-2 font-display text-4xl font-black leading-none">
              Something went sideways
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4E3B36]">
              The page ran into an unexpected problem. Reload to reset your session cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign(window.location.pathname)}
              className="mt-6 min-h-[44px] rounded-full bg-[#D7192F] px-6 py-2.5 text-sm font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]"
            >
              Reload Brand DNA
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
