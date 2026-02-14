
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Blog } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Icons } from '../components/Icons';

export const Dashboard: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredBlog, setHoveredBlog] = useState<Blog | null>(null);
  const [previewModalBlog, setPreviewModalBlog] = useState<Blog | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchMyBlogs = async () => {
      setLoading(true);
      try {
        const allBlogs = await api.blogs.getAll();
        setBlogs(allBlogs.filter(b => b.author_id === user?.id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBlogs();
  }, [isAuthenticated, user, navigate]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.blogs.delete(id);
      setBlogs(blogs.filter(b => b.id !== id));
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    let x = e.clientX + 20;
    let y = e.clientY + 20;

    const previewWidth = 320;
    const previewHeight = 380;

    // Check right boundary
    if (x + previewWidth > window.innerWidth) {
      x = e.clientX - previewWidth - 20;
    }
    // Check bottom boundary
    if (y + previewHeight > window.innerHeight) {
      y = e.clientY - previewHeight - 20;
    }

    setMousePos({ x, y });
  };

  const cleanContentSnippet = (html: string) => {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.textContent || temp.innerText || '';
    return text.length > 180 ? text.substring(0, 180) + '...' : text;
  };

  const openPreview = (blog: Blog) => {
    // If we're on a mobile device or small screen, show a modal instead of hover
    if (window.innerWidth < 1024) {
      setPreviewModalBlog(blog);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
        <div>
          <h1 className="text-4xl font-serif font-extrabold text-slate-900 mb-2 tracking-tight">Creator Hub</h1>
          <p className="text-slate-500 font-medium">Insights and management for your digital workspace.</p>
        </div>
        <Link 
          to="/create" 
          className="group flex items-center justify-center space-x-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-xl hover:shadow-indigo-200 active:scale-95"
        >
          <Icons.Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>New Article</span>
        </Link>
      </div>

      {/* 1. Desktop Floating Preview Tooltip */}
      {hoveredBlog && (
        <div 
          className="fixed z-[100] pointer-events-none transition-all duration-300 ease-out animate-in fade-in zoom-in-95 hidden lg:block"
          style={{ 
            left: mousePos.x, 
            top: mousePos.y,
            width: '320px'
          }}
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] border border-white overflow-hidden ring-1 ring-slate-200/50">
            <div className="h-44 overflow-hidden relative">
              <img 
                src={hoveredBlog.featured_image} 
                alt={hoveredBlog.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                <div className="flex flex-wrap gap-1.5">
                  {hoveredBlog.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-white/20 backdrop-blur-md rounded-lg text-[9px] font-bold text-white uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6">
              <h4 className="font-serif font-bold text-lg text-slate-900 mb-3 leading-tight line-clamp-2">
                {hoveredBlog.title}
              </h4>
              <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-4">
                {cleanContentSnippet(hoveredBlog.content)}
              </p>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center space-x-1.5">
                    <Icons.Eye className="w-3.5 h-3.5" />
                    <span>{hoveredBlog.views}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <Icons.Heart className="w-3.5 h-3.5" />
                    <span>{hoveredBlog.likes}</span>
                  </span>
                </div>
                <span>{new Date(hoveredBlog.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Responsive Preview Modal (for Mobile/Click) */}
      {previewModalBlog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64">
              <img src={previewModalBlog.featured_image} alt={previewModalBlog.title} className="w-full h-full object-cover" />
              <button 
                onClick={() => setPreviewModalBlog(null)}
                className="absolute top-4 right-4 p-2 bg-black/20 backdrop-blur-md text-white rounded-full hover:bg-black/40 transition-colors"
              >
                <Icons.X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                {previewModalBlog.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="text-3xl font-serif font-bold text-slate-900 mb-4">{previewModalBlog.title}</h3>
              <p className="text-slate-600 leading-relaxed mb-8 line-clamp-4">
                {cleanContentSnippet(previewModalBlog.content)}
              </p>
              <div className="flex items-center justify-between gap-4">
                <Link 
                  to={`/blog/${previewModalBlog.slug}`}
                  className="flex-grow py-4 bg-indigo-600 text-white rounded-2xl font-bold text-center shadow-lg hover:bg-indigo-700 transition-all"
                >
                  Read Full Article
                </Link>
                <Link 
                  to={`/edit/${previewModalBlog.id}`}
                  className="px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  Edit
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 -z-10" onClick={() => setPreviewModalBlog(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Stats Column */}
        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
              <Icons.Eye className="w-6 h-6" />
            </div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Total Impact</p>
            <p className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {blogs.reduce((acc, curr) => acc + curr.views, 0).toLocaleString()}
            </p>
            <p className="text-slate-400 text-xs mt-2 font-medium">Combined views across all posts</p>
          </div>
          <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center mb-6">
              <Icons.Heart className="w-6 h-6" />
            </div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Reader Love</p>
            <p className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {blogs.reduce((acc, curr) => acc + curr.likes, 0).toLocaleString()}
            </p>
            <p className="text-slate-400 text-xs mt-2 font-medium">Total reactions from your fans</p>
          </div>
        </div>

        {/* Main List Column */}
        <div className="lg:col-span-3 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
            <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <h2 className="text-xl font-bold text-slate-900">Manage Articles</h2>
              <span className="px-4 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-500 uppercase tracking-wider">
                {blogs.length} Posts
              </span>
            </div>
            
            {loading ? (
              <div className="py-32 text-center">
                <Icons.Loader2 className="w-10 h-10 animate-spin mx-auto text-indigo-600 opacity-20" />
                <p className="mt-4 text-slate-400 text-sm font-medium">Syncing your data...</p>
              </div>
            ) : blogs.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {blogs.map(blog => (
                  <div 
                    key={blog.id} 
                    className="p-8 hover:bg-slate-50 transition-all duration-300 flex flex-col md:flex-row items-center gap-8 group"
                    onMouseMove={handleMouseMove}
                  >
                    <div 
                      className="w-full md:w-56 h-36 rounded-3xl overflow-hidden flex-shrink-0 border border-slate-200 group-hover:border-indigo-200 transition-colors relative cursor-pointer"
                      onMouseEnter={() => setHoveredBlog(blog)}
                      onMouseLeave={() => setHoveredBlog(null)}
                      onClick={() => openPreview(blog)}
                    >
                      <img 
                        src={blog.featured_image} 
                        alt={blog.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                      />
                      <div className="absolute inset-0 bg-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                         <div className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white shadow-xl lg:hidden">
                            <Icons.Eye className="w-6 h-6" />
                         </div>
                      </div>
                    </div>

                    <div className="flex-grow min-w-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em]">{new Date(blog.createdAt).toLocaleDateString()}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{blog.views} Views</span>
                      </div>
                      
                      <h3 
                        className="text-2xl font-serif font-bold text-slate-900 mb-6 line-clamp-1 hover:text-indigo-600 transition-colors cursor-pointer inline-block"
                        onMouseEnter={() => setHoveredBlog(blog)}
                        onMouseLeave={() => setHoveredBlog(null)}
                        onClick={() => openPreview(blog)}
                      >
                        {blog.title}
                      </h3>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Link to={`/edit/${blog.id}`} className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50/50 transition-all" title="Edit Article">
                            <Icons.Edit2 className="w-5 h-5" />
                          </Link>
                          <button 
                            onClick={() => handleDelete(blog.id)}
                            className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:text-red-600 hover:border-red-100 hover:bg-red-50/50 transition-all"
                            title="Delete Article"
                          