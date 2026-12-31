import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Hexagon,
  Layers,
  Activity,
  GraduationCap,
  GalleryHorizontalEnd,
  Award,
  User,
  ChevronLeft,
  Crown,
  PenTool,
  LayoutDashboard,
  LogOut
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (location.pathname.startsWith('/studio')) {
    return null;
  }

  const navLinks = [
    { path: '/systems', name: 'Systems', icon: <Layers size={16} /> },
    { path: '/decks', name: 'Decks', icon: <GalleryHorizontalEnd size={16} /> },
    { path: '/pulse', name: 'Pulse', icon: <Activity size={16} /> },
    { path: '/forge', name: 'Forge', icon: <GraduationCap size={16} /> },
    { path: '/vault', name: 'Vault', icon: <Award size={16} /> }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleBadge = () => {
    if (user?.role === 'superadmin') {
      return {
        to: '/super-admin',
        label: 'القيادة السيادية',
        icon: <Crown size={15} className={isLight ? 'text-amber-600' : 'text-amber-300'} />,
        style: isLight
          ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 shadow-sm'
          : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
      };
    }
    if (user?.role === 'admin') {
      return {
        to: '/studio',
        label: 'استوديو الأدمن',
        icon: <PenTool size={15} className={isLight ? 'text-indigo-600' : 'text-indigo-300'} />,
        style: isLight
          ? 'bg-indigo-50 border-indigo-300 text-indigo-950 hover:bg-indigo-100 shadow-sm'
          : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/25'
      };
    }

    const safeName = (user?.fullName || user?.email?.split('@')[0] || 'العميل')
      .trim()
      .split(' ')[0];

    return {
      to: '/dashboard',
      label: safeName,
      icon: <LayoutDashboard size={15} className={isLight ? 'text-cyan-700' : 'text-cyan-300'} />,
      style: isLight
        ? 'bg-cyan-50 border-cyan-300 text-cyan-950 hover:bg-cyan-100 shadow-sm'
        : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/20'
    };
  };

  const navSurfaceClass = isLight
    ? scrolled
      ? 'bg-white/92 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_4px_24px_rgba(15,23,42,0.06)] py-3'
      : 'bg-white/80 backdrop-blur-md border-b border-slate-200/60 py-4'
    : scrolled
      ? 'bg-[#030712]/80 backdrop-blur-xl border-b border-slate-800/80 py-3'
      : 'bg-transparent py-5';

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${navSurfaceClass}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex items-center justify-center">
            <Hexagon
              size={32}
              className={
                isLight
                  ? 'text-cyan-700 group-hover:text-cyan-600 transition-colors'
                  : 'text-cyan-500 group-hover:text-cyan-400 transition-colors'
              }
              strokeWidth={1.7}
            />
            <div
              className={`absolute w-2 h-2 rounded-full animate-pulse ${
                isLight
                  ? 'bg-cyan-600 shadow-[0_0_8px_rgba(8,145,178,0.65)]'
                  : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'
              }`}
            />
          </div>
          <span
            className={`text-2xl font-black tracking-[0.2em] font-mono mt-1 transition-colors ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}
          >
            XERIV
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = location.pathname.includes(link.path);
            return (
              <Link key={link.path} to={link.path} className="group flex items-center gap-2 relative">
                <div
                  className={`transition-colors ${
                    isActive
                      ? isLight
                        ? 'text-cyan-700'
                        : 'text-cyan-400'
                      : isLight
                        ? 'text-slate-500 group-hover:text-cyan-700'
                        : 'text-slate-400 group-hover:text-cyan-300'
                  }`}
                >
                  {link.icon}
                </div>
                <span
                  className={`text-sm font-black uppercase tracking-widest transition-colors ${
                    isActive
                      ? isLight
                        ? 'text-slate-950'
                        : 'text-white'
                      : isLight
                        ? 'text-slate-700 group-hover:text-slate-950'
                        : 'text-slate-300 group-hover:text-white'
                  }`}
                >
                  {link.name}
                </span>
                {isActive && (
                  <div
                    className={`absolute -bottom-3 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent ${
                      isLight ? 'via-cyan-600' : 'via-cyan-500'
                    } to-transparent`}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {user ? (
          <div className="flex items-center gap-2.5">
            {(() => {
              const badge = getRoleBadge();
              return (
                <Link
                  to={badge.to}
                  className={`px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 transition-all border ${badge.style}`}
                >
                  {badge.icon}
                  <span>{badge.label}</span>
                </Link>
              );
            })()}
            <button
              type="button"
              onClick={handleLogout}
              title="تسجيل الخروج"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-600'
                  : 'bg-slate-900 border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400'
              }`}
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className={`px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-lg group ${
              isLight
                ? 'xeriv-preserve-dark bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white'
                : 'bg-slate-900/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-white backdrop-blur-sm'
            }`}
          >
            <User size={16} className="text-cyan-400" />
            <span className="tracking-wide" >بوابة العملاء </span>
            <ChevronLeft
              size={14}
              className="text-slate-400 group-hover:text-white group-hover:-translate-x-1 transition-all"
            />
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;