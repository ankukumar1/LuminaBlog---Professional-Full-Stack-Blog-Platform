
import React from 'react';
// Fix: Added Link to the imports from react-router-dom
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { BlogDetail } from './pages/BlogDetail';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Editor } from './pages/Editor';
import { Icons } from './components/Icons';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Icons.Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
    </div>
  );
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  return <>{children}</>;
};

const Footer: React.FC = () => (
  <footer className="bg-slate-900 pt-24 pb-12 text-slate-400">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-1">
          <div className="flex items-center space-x-2 text-white mb-6">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Icons.Layers className="w-5 h-5" />
            </div>
            <span className="text-xl font-serif font-extrabold tracking-tight">LuminaBlog</span>
          </div>
          <p className="text-sm leading-relaxed mb-8">
            A premium blogging platform designed for the thinkers, the makers, and the world-changers. Craft your legacy, one article at a time.
          </p>
          <div className="flex items-center space-x-4">
            <Icons.Twitter className="w-5 h-5 hover:text-indigo-400 cursor-pointer transition-colors" />
            <Icons.Github className="w-5 h-5 hover:text-indigo-400 cursor-pointer transition-colors" />
            <Icons.Linkedin className="w-5 h-5 hover:text-indigo-400 cursor-pointer transition-colors" />
          </div>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-6">Platform</h4>
          <ul className="space-y-4 text-sm">
            <li><Link to="/" className="hover:text-indigo-400 transition-colors">Featured Authors</Link></li>
            <li><Link to="/" className="hover:text-indigo-400 transition-colors">Popular Topics</Link></li>
            <li><Link to="/" className="hover:text-indigo-400 transition-colors">Editor's Choice</Link></li>
            <li><Link to="/" className="hover:text-indigo-400 transition-colors">RSS Feed</Link></li>
          </ul>
        </div>
        
        <div>
          <h4 className="text-white font-bold mb-6">Support</h4>
          <ul className="space-y-4 text-sm">
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Community</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6">Mobile App</h4>
          <div className="space-y-3">
             <div className="bg-slate-800 p-4 rounded-xl flex items-center space-x-3 cursor-pointer hover:bg-slate-700 transition-all border border-slate-700">
               <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                 <Icons.ChevronRight className="w-4 h-4 text-white" />
               </div>
               <div>
                 <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Available on</p>
                 <p className="text-sm font-bold text-white">App Store</p>
               </div>
             </div>
             <div className="bg-slate-800 p-4 rounded-xl flex items-center space-x-3 cursor-pointer hover:bg-slate-700 transition-all border border-slate-700">
               <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                 <Icons.ChevronRight className="w-4 h-4 text-white" />
               </div>
               <div>
                 <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Coming soon to</p>
                 <p className="text-sm font-bold text-white">Google Play</p>
               </div>
             </div>
          </div>
        </div>
      </div>
      
      <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 text-xs font-medium uppercase tracking-[0.2em]">
        <p>© 2024 LUMINA MEDIA GROUP. ALL RIGHTS RESERVED.</p>
        <div className="flex items-center space-x-6">
          <a href="#" className="hover:text-white">Cookies</a>
          <a href="#" className="hover:text-white">Legal</a>
          <a href="#" className="hover:text-white">Diversity</a>
        </div>
      </div>
    </div>
  </footer>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <div className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/create" element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              } />
              
              <Route path="/edit/:id" element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              } />
              
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
