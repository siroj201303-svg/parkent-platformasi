import { Component, ErrorInfo, ReactNode } from 'react';
import firebaseConfig from '../../firebase-applet-config.json';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Noma\'lum xatolik yuz berdi'
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isQuotaExceeded =
        this.state.errorMessage.includes('Quota exceeded') ||
        this.state.errorMessage.includes('Free daily read units');

      const upgradeLink = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-semibold text-slate-900">
              {isQuotaExceeded
                ? 'Ma\'lumotlar bazasi kunlik limiti tugadi'
                : 'Ilovada xatolik yuz berdi'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isQuotaExceeded
                ? 'Bepul tarifdagi kunlik o\'qish limiti tugadi. Limit ertaga yangilanadi yoki quyidagi havola orqali tarifni oshirishingiz mumkin.'
                : 'Iltimos, sahifani yangilab qayta urinib ko\'ring.'}
            </p>
            {isQuotaExceeded && (
              <a
                href={upgradeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-medium text-emerald-700 underline"
              >
                Firebase konsolida tarifni ko'rish
              </a>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
              >
                Sahifani yangilash
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
