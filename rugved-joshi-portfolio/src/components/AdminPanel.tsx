import { useState, useEffect } from 'react';
import { Shield, Lock, Unlock, Mail, LogOut, CheckCircle, AlertTriangle, Cloud, RefreshCw } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, googleProvider, signInWithPopup, signOut } from '../firebase';

interface AdminPanelProps {
  onAdminChange: (isAdmin: boolean) => void;
  isSyncing?: boolean;
}

export default function AdminPanel({ onAdminChange, isSyncing = false }: AdminPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);

  const ADMIN_EMAIL = 'ruchahjoshi13@gmail.com';
  const isAdmin = currentUser?.email === ADMIN_EMAIL;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      onAdminChange(user?.email === ADMIN_EMAIL);
    });
    return unsubscribe;
  }, [onAdminChange]);

  const handleLogin = async () => {
    try {
      setLoginError(null);
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error("Login failed:", error);
      if (error && (error.code === 'auth/popup-closed-by-user' || error.message?.includes('popup-closed-by-user'))) {
        setLoginError("The login window was closed before finishing. Please click Sign In again.");
      } else if (error && (error.code === 'auth/popup-blocked' || error.message?.includes('popup-blocked'))) {
        setLoginError("The sign-in popup was blocked by your browser. Please allow popups for this site and try again.");
      } else {
        setLoginError(error.message || "Authentication failed. Make sure popups are enabled.");
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        type="button"
        id="admin-float-btn"
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-3.5 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center border ${
          isAdmin 
            ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white scale-105 animate-pulse' 
            : currentUser
            ? 'bg-amber-600 hover:bg-amber-500 border-amber-400 text-white'
            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-indigo-400 hover:text-indigo-300'
        }`}
        title="Admin Control Panel"
      >
        {isAdmin ? <Unlock className="w-5 h-5 animate-bounce-short" /> : <Lock className="w-5 h-5" />}
      </button>

      {/* Floating Panel Drawer */}
      {isOpen && (
        <div 
          id="admin-panel-drawer"
          className="fixed bottom-22 right-6 z-50 w-80 sm:w-96 rounded-2xl bg-[#0b0f1d]/95 border border-slate-800/80 backdrop-blur-xl p-5 shadow-2xl animate-in slide-in-from-bottom-4 duration-300 text-left"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/60 mb-4">
            <div className="flex items-center gap-2">
              <Shield className={`w-5 h-5 ${isAdmin ? 'text-emerald-400' : 'text-indigo-400'}`} />
              <h4 className="text-sm font-bold text-white font-display">Rugved Portfolio CMS</h4>
            </div>
            
            <div className="flex items-center gap-2">
              {isSyncing && (
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-mono">
                  <RefreshCw className="w-3" />
                  <span>Saving</span>
                </div>
              )}
              <Cloud className="w-4 h-4 text-slate-500" />
            </div>
          </div>

          {/* Conditional Body */}
          {!currentUser ? (
            /* Login Form */
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect your Google account to release the portfolio edit locks. Changes are saved instantly in Firebase.
              </p>
              
              <button
                type="button"
                id="google-login-btn"
                onClick={handleLogin}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15"
              >
                <Lock className="w-3.5 h-3.5" />
                Sign In with Google
              </button>
              
              {loginError && (
                <p className="text-[10px] text-red-400 mt-2 font-medium bg-red-500/5 p-2 rounded border border-red-500/10">
                  {loginError}
                </p>
              )}
            </div>
          ) : (
            /* Authenticated User Panel */
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-400 uppercase font-mono overflow-hidden">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt={currentUser.displayName || ''} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentUser.email?.[0] || 'U'
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h5 className="font-semibold text-white text-xs truncate">{currentUser.displayName || 'Authorized User'}</h5>
                  <p className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-slate-500" />
                    {currentUser.email}
                  </p>
                </div>
              </div>

              {isAdmin ? (
                /* Admin status block */
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-start gap-2 max-w-full">
                  <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h6 className="font-bold text-emerald-200">Owner Access Granted</h6>
                    <p className="text-[10px] text-emerald-400 leading-normal">
                      Welcome, Rugved. Inline editing handles are unlocked page-wide. Upload media files directly!
                    </p>
                  </div>
                </div>
              ) : (
                /* Non-admin block */
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <h6 className="font-bold text-amber-200">Access Restricted (Read-only)</h6>
                    <p className="text-[10px] text-amber-400 leading-normal">
                      Permissions are assigned only to <strong className="text-slate-100 font-mono select-all">ruchahjoshi13@gmail.com</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* Footer Controls */}
              <div className="pt-2 border-t border-slate-800/40 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">Role: {isAdmin ? 'Owner' : 'Viewer'}</span>
                
                <button
                  type="button"
                  id="admin-logout-btn"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 hover:text-red-400 text-slate-450 transition-colors border border-slate-800 font-semibold"
                >
                  <LogOut className="w-3 h-3" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
