import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useTheme } from '../contexts/ThemeContext';

const MainLayout = ({ children }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <div
      className={`flex flex-col min-h-screen font-['Readex_Pro',sans-serif] transition-colors duration-300 ${
        isLight ? 'bg-[#F4F6FA] text-slate-800' : 'bg-[#030712] text-slate-300'
      }`}
      dir="rtl"
    >
      <Navbar />
      <main className="flex-grow w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;