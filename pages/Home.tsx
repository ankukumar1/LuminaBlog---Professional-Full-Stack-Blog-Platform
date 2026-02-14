
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Blog } from '../types';
import { api } from '../services/api';
import { BlogCard } from '../components/BlogCard';
import { Icons } from '../components/Icons';

export const Home: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const tagFilter = queryParams.get('tag');

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const data = await api.blogs.getAll({ 
          q: searchTerm, 
          tag: tagFilter || undefined 
        });
        setBlogs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, [searchTerm, tagFilter]);

  return (
    <div className="pb-20">
      {/* Hero Section */}
      {!tagFilter && !searchTerm && (
        <section className="relative bg-slate-900 pt-20 pb-32 overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-indigo-500 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-purple-500 rounded-full blur-[120px]" />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6">
                <Icons.TrendingUp className="w-3.5 h-3.5" />
                <span>Modern Blogging Excellence</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-extrabold text-white mb-8 tracking-tight leading-[1.1]">
                Stories that <span className="text-indigo-400 italic">shape</span> the future.
              </h1>
              <p className="text-xl text-slate-400 mb-12 leading-relaxed">
                Join our community of over 50,000 readers and writers exploring tech, lifestyle, and design.
              </p>
              
              <div className="relative max-w-xl mx-auto group">
                <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-400 transition-colors" />
                <input 
                  type="text"
                  placeholder="Search articles, tags, authors..."
                  className="w-full bg-white/10 border border-slate-700 rounded-2xl py-5 pl-12 pr-6 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/15 transition-all text-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center space-x-3">
            <div className="w-1.5 h-8 bg-indigo-600 rounded-full" />
            <h2 className="text-3xl font-bold text-slate-900">
              {tagFilter ? `Showing topics: ${tagFilter}` : searchTerm ? `Results for: ${searchTerm}` : 'Recent Articles'}
            </h2>
          </div>
          
          <div className="flex items-center space-x-2 text-slate-500 text-sm font-medium">
            <span>Sort by:</span>
            <select className="bg-transparent border-none focus:ring-0 text-indigo-600 cursor-pointer">
              <option>Newest First</option>
              <option>Popularity</option>
              <option>Reading Time</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-4">
                <div className="w-full h-48 bg-slate-100 rounded-xl" />
                <div className="h-4 w-1/4 bg-slate-100 rounded" />
                <div className="h-6 w-3/4 bg-slate-100 rounded" />
                <div className="h-20 w-full bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map(blog => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icons.Search className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No articles found</h3>
            <p className="text-slate-500">Try adjusting your search or filters to find what you're looking for.</p>
            <button 
              onClick={() => {setSearchTerm(''); window.history.replaceState({}, '', '/');}}
              className="mt-6 text-indigo-600 font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>

      {/* Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="bg-indigo-600 rounded-[2.5rem] p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="max-w-md">
              <h2 className="text-3xl font-bold text-white mb-4">Subscribe to our digest</h2>
              <p className="text-indigo-100 text-lg">Get the best of LuminaBlog delivered directly to your inbox every week. No spam, just pure signal.</p>
            </div>
            <div className="w-full max-w-md">
              <form className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="flex-grow bg-white/20 border border-white/30 rounded-xl px-5 py-4 text-white placeholder:text-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                  required
                />
                <button className="bg-white text-indigo-600 font-bold px-8 py-4 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg">
                  Join
                </button>
              </form>
              <p className="text-indigo-200 text-xs mt-3">By joining, you agree to our Terms and Privacy Policy.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
