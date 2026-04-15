import React, { ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleRetry = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center p-6 bg-white">
          <div className="max-w-sm w-full flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-gray-900">Oops!</h3>
              <p className="text-sm font-medium text-gray-500 leading-relaxed">
                애플리케이션에 예기치 않은 오류가 발생했습니다.
              </p>
              {this.state.error && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl text-[10px] font-mono text-gray-400 break-all text-left">
                  {this.state.error.message}
                </div>
              )}
            </div>

            <button
              onClick={this.handleRetry}
              className="w-full py-4 bg-black text-white rounded-2xl font-black flex items-center justify-center space-x-2 active:scale-95 transition-transform"
            >
              <RotateCcw className="w-5 h-5" />
              <span>다시 시도 (새로고침)</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
