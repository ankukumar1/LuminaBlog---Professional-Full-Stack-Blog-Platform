
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Icons } from '../components/Icons';
import { GoogleGenAI } from "@google/genai";

const PREDEFINED_TAGS = [
  'Technology', 'Design', 'AI', 'Lifestyle', 'Productivity', 
  'WebDev', 'Programming', 'Business', 'Marketing', 'Health',
  'Finance', 'Education', 'Travel', 'Food', 'Art'
];

export const Editor: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customTag, setCustomTag] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    featured_image: '',
    tags: [] as string[]
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (id) {
      const fetchBlog = async () => {
        setLoading(true);
        try {
          const blogs = await api.blogs.getAll();
          const blog = blogs.find(b => b.id === id);
          if (blog) {
            if (blog.author_id !== user?.id) {
              navigate('/');
              return;
            }
            setFormData({
              title: blog.title,
              content: blog.content,
              featured_image: blog.featured_image,
              tags: blog.tags
            });
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchBlog();
    }
  }, [id, isAuthenticated, user, navigate]);

  /**
   * Generates a preview of the slug for UI feedback.
   */
  const previewSlug = useMemo(() => {
    if (!formData.title) return '';
    return formData.title
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }, [formData.title]);

  const handleAiGenerate = async () => {
    if (!formData.title) {
      alert('Please enter a title first so the AI has a topic to write about.');
      return;
    }

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Write a compelling, professional, and informative blog post body for the title: "${formData.title}". 
        
        Requirements:
        1. Output ONLY the body content in clean HTML format.
        2. Use <h2> for section headings.
        3. Use <p> for paragraphs.
        4. Use <ul> and <li> for bullet points where appropriate.
        5. Include a brief introductory paragraph and a concluding summary.
        6. Do not include a <h1> tag (the title is handled elsewhere).
        7. Make it approximately 400-600 words long.`,
        config: {
          systemInstruction: "You are a world-class professional blogger and subject matter expert. Your writing style is engaging, authoritative, and helpful. You format your content perfectly for web consumption using clean HTML structures.",
          temperature: 0.8,
        }
      });

      const generatedContent = response.text || '';
      setFormData(prev => ({ ...prev, content: generatedContent }));
    } catch (err) {
      console.error('AI Generation failed:', err);
      alert('AI generation failed. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTag = (tag: string) => {
    setFormData(prev => {
      const isSelected = prev.tags.includes(tag);
      if (isSelected) {
        return { ...prev, tags: prev.tags.filter(t => t !== tag) };
      } else {
        return { ...prev, tags: [...prev.tags, tag] };
      }
    });
  };

  const addCustomTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && customTag.trim()) {
      e.preventDefault();
      const tag = customTag.trim();
      if (!formData.tags.includes(tag)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      }
      setCustomTag('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (formData.tags.length === 0) {
      alert('Please select at least one tag.');
      return;
    }
    setSaving(true);

    try {
      if (id) {
        await api.blogs.update(id, formData);
      } else {
        await api.blogs.create(formData, user.id, user.name);
      }
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="py-20 text-center">
      <Icons.Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
      <p className="mt-4 text-slate-500">Loading editor...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="animate-in fade-in slide-in-from-left-4 duration-700">
          <h1 className="text-4xl font-serif font-extrabold text-slate-900 mb-2">
            {id ? 'Refine your masterpiece' : 'Craft a new story'}
          </h1>
          <p className="text-slate-500 font-medium italic">"The scariest moment is always just before you start." — Stephen King</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleAiGenerate}
            disabled={isGenerating || !formData.title}
            className="group relative flex items-center space-x-2 px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-bold shadow-xl hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center space-x-2">
              {isGenerating ? (
                <Icons.Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Icons.Sparkles className="w-5 h-5" />
              )}
              <span>{formData.content ? 'Rewrite with AI' : 'Generate with AI'}</span>
            </div>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
          <div className="space-y-2 group">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] group-focus-within:text-indigo-600 transition-colors">Article Title</label>
            <input 
              type="text"
              required
              placeholder="Enter a captivating headline..."
              className="w-full text-4xl font-serif font-extrabold bg-transparent border-b-2 border-slate-200 py-4 focus:outline-none focus:border-indigo-600 transition-all placeholder:text-slate-200"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            {previewSlug && (
              <div className="flex items-center space-x-2 py-2 px-1 text-slate-400 text-xs font-medium animate-in fade-in duration-500">
                <Icons.Bookmark className="w-3.5 h-3.5" />
                <span className="opacity-60">Permalink:</span>
                <span className="text-indigo-400 font-mono">/blog/{previewSlug}</span>
              </div>
            )}
          </div>

          <div className="space-y-2 relative group">
             <label className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] group-focus-within:text-indigo-600 transition-colors">Content Body</label>
            <textarea 
              required
              placeholder="Tell your story... (HTML is supported for styling)"
              className={`w-full min-h-[600px] text-xl leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-3xl p-8 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all resize-none shadow-sm ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              readOnly={isGenerating}
            />
            {isGenerating && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-50/50 backdrop-blur-[1px] rounded-3xl z-10">
                <div className="bg-white px-8 py-5 rounded-2xl shadow-2xl border border-slate-100 flex items-center space-x-4 animate-bounce">
                  <Icons.Sparkles className="w-6 h-6 text-indigo-600 animate-pulse" />
                  <span className="font-bold text-slate-900">Lumina AI is writing...</span>
                </div>
              </div>
            )}
            <div className="absolute bottom-6 right-6 flex items-center space-x-2 text-slate-400 text-xs font-medium">
              <Icons.Layers className="w-3 h-3" />
              <span>{formData.content.length} characters</span>
            </div>
          </div>
        </div>

        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700 delay-200">
          <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm space-y-8 sticky top-24">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Publishing Desk</h3>
            
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] block">Cover Image</label>
              <div className="relative group">
                <input 
                  type="url"
                  placeholder="Paste Unsplash URL..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  value={formData.featured_image}
                  onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                />
              </div>
              {formData.featured_image ? (
                <div className="mt-4 aspect-video rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner group">
                  <img src={formData.featured_image} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              ) : (
                <div className="mt-4 aspect-video rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                  <Icons.Plus className="w-6 h-6 mb-2" />
                  <p className="text-[10px] font-bold uppercase">No image provided</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] block">Topic Selection</label>
              <div className="flex flex-wrap gap-2">
                {PREDEFINED_TAGS.map(tag => {
                  const isSelected = formData.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 ${
                        isSelected 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' 
                        : 'bg-slate-50 text-slate-500 border-slate-100 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                    >
                      {isSelected ? <Icons.Check className="w-3 h-3" /> : <Icons.Hash className="w-3 h-3 text-slate-300" />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
              
              <div className="relative">
                <Icons.Plus className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Add custom tag (press Enter)"
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={addCustomTag}
                />
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <button 
                type="submit"
                disabled={saving || isGenerating}
                className="w-full py-4.5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl hover:bg-indigo-700 hover:shadow-indigo-200 disabled:opacity-50 transition-all flex items-center justify-center space-x-3 active:scale-[0.98]"
              >
                {saving ? (
                  <Icons.Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Icons.Check className="w-5 h-5" />
                )}
                <span>{id ? 'Update Article' : 'Launch Post'}</span>
              </button>
              <button 
                type="button"
                onClick={() => navigate('/dashboard')}
                className="w-full py-3 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-800 transition-colors"
              >
                Cancel Draft
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
