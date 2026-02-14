
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icons } from './Icons';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Icons.Layers className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold font-serif text-slate-900 tracking-tight">LuminaBlog</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Home</Link>
            <div className="relative group">
              <button className="flex items-center space-x-1 text-slate-600 hover:text-indigo-600 font-medium py-2">
                <span>Topics</span>
                <Icons.ChevronRight className="w-4 h-4 rotate-90" />
              </button>
              <div className="absolute right-0 w-48 mt-0 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right">
                <div className="p-2 space-y-1">
                  {['Technology', 'Design', 'AI', 'Lifestyle'].map(tag => (
                    <Link key={tag} to={`/?tag=${tag}`} className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded-lg">
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link to="/create" className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md">
                  <Icons.Plus className="w-4 h-4" />
                  <span>Write</span>
                </Link>
                <div className="relative group">
                  <button className="w-10 h-10 rounded-full border-2 border-slate-200 overflow-hidden focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    <img src={user?.avatar} alt={user?.name} className="w-full h-full object-cover" />
                  </button>
                  <div className="absolute right-0 w-56 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right">
                    <div className="p-4 border-b border-slate-100">
                      <p className="font-semibold text-slate-900">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <Link to="/dashboard" className="flex items-center space-x-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg">
                        <Icons.User className="w-4 h-4" />
                        <span>My Dashboard</span>
                      </Link>
                      <button onClick={handleLogout} className="flex w-full items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                        <Icons.LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium">Log in</Link>
                <Link to="/register" className="px-5 py-2.5 bg-slate-900 text-white rounded-full font-medium hover:bg-slate-800 transition-all">Join free</Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg text-slate-600 hover:bg-slate-100">
              {isOpen ? <Icons.X className="w-6 h-6" /> : <Icons.Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          <Link to="/" className="block py-2 text-lg font-medium text-slate-700" onClick={() => setIsOpen(false)}>Home</Link>
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Categories</p>
            <div className="grid grid-cols-2 gap-2">
              {['Technology', 'Design', 'AI', 'Lifestyle'].map(tag => (
                <Link key={tag} to={`/?tag=${tag}`} className="px-3 py-2 bg-slate-50 rounded-lg text-sm text-slate-600" onClick={() => setIsOpen(false)}>
                  {tag}
                </Link>
              ))}
            </div>
          </div>
          <div className="pt-4 flex flex-col space-y-3">
            {isAuthenticated ? (
              <>
                <Link to="/create" className="w-full py-3 bg-indigo-600 text-white rounded-xl text-center font-bold" onClick={() => setIsOpen(false)}>Write Post</Link>
                <Link to="/dashboard" className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl text-center font-bold" onClick={() => setIsOpen(false)}>Dashboard</Link>
                <button onClick={handleLogout} className="w-full py-3 border border-red-200 text-red-600 rounded-xl font-bold">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl text-center font-bold" onClick={() => setIsOpen(false)}>Log In</Link>
                <Link to="/register" className="w-full py-3 bg-indigo-600 text-white rounded-xl text-center font-bold" onClick={() => setIsOpen(false)}>Join Now</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
