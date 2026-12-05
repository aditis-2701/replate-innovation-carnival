import { useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  ShieldCheck,
  Store,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import {
  AdminPage,
  BusinessPage,
  CustomerPage,
  WorkspaceMode,
} from '../types/replate';

interface NavbarProps {
  workspace: WorkspaceMode;
  setWorkspace: (mode: WorkspaceMode) => void;
  customerPage: CustomerPage;
  setCustomerPage: (page: CustomerPage) => void;
  businessPage: BusinessPage;
  setBusinessPage: (page: BusinessPage) => void;
  adminPage: AdminPage;
  setAdminPage: (page: AdminPage) => void;
}

export function Navbar({
  workspace,
  setWorkspace,
  customerPage,
  setCustomerPage,
  businessPage,
  setBusinessPage,
  adminPage,
  setAdminPage,
}: NavbarProps) {
  const { user, isAdmin, userProfile, signInWithGoogle, logout, computedStats } = useReplate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const customerLinks: { id: CustomerPage; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'compost', label: 'Compost' },
    { id: 'orders', label: 'My Orders' },
    { id: 'rewards', label: 'Arcade' },
  ];

  const businessLinks: { id: BusinessPage; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'listings', label: 'My Listings' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'business-profile', label: 'Business Profile' },
  ];

  const adminLinks: { id: AdminPage; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'users', label: 'Users' },
    { id: 'businesses', label: 'Businesses' },
    { id: 'listings', label: 'Listings' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'reports', label: 'Reports' },
  ];

  const firstName =
    userProfile?.displayName?.split(' ')[0] ||
    user?.displayName?.split(' ')[0] ||
    'Account';

  const renderLinks = (isMobile = false) => {
    const baseClass = isMobile
      ? 'block w-full text-left py-2.5 px-3 rounded-xl text-sm font-bold'
      : 'text-sm font-bold whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer';

    if (workspace === 'customer') {
      return customerLinks.map((item) => {
        const active = customerPage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setCustomerPage(item.id);
              setMobileNavOpen(false);
            }}
            className={
              isMobile
                ? `${baseClass} ${active ? 'bg-[#1B7A43] text-white' : 'text-[#112217] hover:bg-[#112217]/5'}`
                : `${baseClass} ${
                    active
                      ? 'border-[#1B7A43] text-[#1B7A43]'
                      : 'border-transparent text-[#112217]/70 hover:text-[#112217]'
                  }`
            }
          >
            {item.label}
          </button>
        );
      });
    }

    if (workspace === 'business') {
      return businessLinks.map((item) => {
        const active = businessPage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setBusinessPage(item.id);
              setMobileNavOpen(false);
            }}
            className={
              isMobile
                ? `${baseClass} ${active ? 'bg-[#1B7A43] text-white' : 'text-[#112217] hover:bg-[#112217]/5'}`
                : `${baseClass} ${
                    active
                      ? 'border-[#1B7A43] text-[#1B7A43]'
                      : 'border-transparent text-[#112217]/70 hover:text-[#112217]'
                  }`
            }
          >
            {item.label}
          </button>
        );
      });
    }

    return adminLinks.map((item) => {
      const active = adminPage === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            setAdminPage(item.id);
            setMobileNavOpen(false);
          }}
          className={
            isMobile
              ? `${baseClass} ${active ? 'bg-[#1B7A43] text-white' : 'text-[#112217] hover:bg-[#112217]/5'}`
              : `${baseClass} ${
                  active
                    ? 'border-[#1B7A43] text-[#1B7A43]'
                    : 'border-transparent text-[#112217]/70 hover:text-[#112217]'
                }`
          }
        >
          {item.label}
        </button>
      );
    });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F2F7F1]/95 backdrop-blur-sm border-b-2 border-[#112217]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setWorkspace('customer');
            setCustomerPage('home');
          }}
          className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#112217] whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 -rotate-3 group-hover:rotate-3 transition-transform"
          >
            <rect x="2" y="2" width="24" height="24" rx="7" fill="#1B7A43" stroke="#112217" strokeWidth="2" />
            <path
              d="M8.5 15.5C8.5 11.8 11.8 9 18 9C18 15.2 15 18.5 11.5 18.5C9.8 18.5 8.5 17.3 8.5 15.5Z"
              fill="#F5B700"
            />
            <path
              d="M11 16.5L15.5 12"
              stroke="#112217"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span>REPLATE</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 overflow-x-auto"
        >
          {renderLinks(false)}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0 relative">
          {!user ? (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="px-4 py-2 rounded-xl bg-[#F5B700] text-[#112217] text-sm font-extrabold game-btn whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl bg-white text-[#112217] text-sm font-extrabold game-btn flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="max-w-[110px] truncate">{firstName}</span>
              <ChevronDown className="w-4 h-4 text-[#112217]" />
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border-2 border-[#112217] bg-white text-[#112217]"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-72 bg-white game-card-lg rounded-2xl p-3 space-y-2">
                {user ? (
                  <div className="px-3 py-2 border-b-2 border-[#112217]/10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#112217] truncate">
                        {userProfile?.displayName || user.displayName}
                      </p>
                      <p className="text-xs text-[#1B7A43] font-mono-num font-bold mt-0.5">
                        {computedStats.pointsBalance} XP · {computedStats.totalRescued} rescued
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setWorkspace('customer');
                        setCustomerPage('profile');
                        setMenuOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#E1EFE0] text-[#112217] text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      Profile
                    </button>
                  </div>
                ) : (
                  <div className="p-2">
                    <p className="text-xs text-[#112217]/75 mb-3">
                      Sign in with Google to save surplus boxes, keep streaks, or list your kitchen.
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await signInWithGoogle();
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#1B7A43] text-white text-sm font-extrabold game-btn cursor-pointer"
                    >
                      Continue with Google
                    </button>
                  </div>
                )}

                <div className="pt-1">
                  <p className="px-3 py-1 text-xs font-bold text-[#112217]/55">
                    Switch Mode
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspace('customer');
                      setCustomerPage('home');
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      workspace === 'customer'
                        ? 'bg-[#F5B700]/25 text-[#112217]'
                        : 'text-[#112217] hover:bg-[#112217]/5'
                    }`}
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Customer Marketplace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspace('business');
                      setBusinessPage('overview');
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      workspace === 'business'
                        ? 'bg-[#F5B700]/25 text-[#112217]'
                        : 'text-[#112217] hover:bg-[#112217]/5'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>Business Partner Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspace('admin');
                      setAdminPage('dashboard');
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                      workspace === 'admin'
                        ? 'bg-[#F5B700]/25 text-[#112217]'
                        : 'text-[#112217] hover:bg-[#112217]/5'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Console {isAdmin ? '' : '(Restricted)'}</span>
                  </button>
                </div>

                {user && (
                  <div className="pt-2 border-t-2 border-[#112217]/10">
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await logout();
                        setWorkspace('customer');
                        setCustomerPage('home');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-bold text-[#C9462B] hover:bg-[#C9462B]/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {mobileNavOpen && (
        <div className="md:hidden border-t-2 border-[#112217] bg-white px-4 py-3 space-y-1">
          {renderLinks(true)}
          {workspace === 'customer' && (
            <button
              type="button"
              onClick={() => {
                setCustomerPage('profile');
                setMobileNavOpen(false);
              }}
              className={`block w-full text-left py-2.5 px-3 rounded-xl text-sm font-bold ${
                customerPage === 'profile' ? 'bg-[#1B7A43] text-white' : 'text-[#112217] hover:bg-[#112217]/5'
              }`}
            >
              My Profile
            </button>
          )}
        </div>
      )}
    </header>
  );
}
