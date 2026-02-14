
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Blog, Comment } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Icons } from '../components/Icons';

export const BlogDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContent = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const blogData = await api.blogs.getBySlug(slug);
        setBlog(blogData);
        const commentData = await api.comments.getByBlog(blogData.id);
        setComments(commentData);
      } catch (err) {
        console.error(err);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [slug, navigate]);

  const handleLike = async () => {
    if (!isAuthenticated || !blog) {
      navigate('/login');
      return;
    }
    try {
      const updated = await api.blogs.toggleLike(blog.id, user!.id);
      setBlog(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !blog || !user) return;
    setCommenting(true);
    try {
      const added = await api.comments.add(blog.id, user.id, user.name, newComment);
      setComments([added, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setCommenting(false);
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await api.comments.delete(id);
      setComments(comments.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const shareOnTwitter = () => {
    if (!blog) return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out this article: ${blog.title}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    if (!blog) return;
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
  };

  const toggleBookmark = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setIsBookmarked(!isBookmarked);
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <Icons.Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-4" />
      <p className="text-slate-500 font-medium">Brewing the content for you...</p>
    </div>
  );

  if (!blog) return null;

  return (
    <div className="pb-24">
      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 pt-12 pb-16">
        <Link to="/" className="inline-flex items-center space-x-2 text-indigo-600 font-semibold mb-8 hover:translate-x-[-4px] transition-transform">
          <Icons.ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {blog.tags.map(tag => (
            <span key={tag} className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
              {tag}
            </span>
          ))}
        </div>

        <h1 className="text-4xl md:text-6xl font-serif font-extrabold text-slate-900 leading-[1.15] mb-8">
          {blog.title}
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-8 border-y border-slate-100">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-full bg-slate-200 overflow-hidden">
               <img src={`https://picsum.photos/seed/${blog.author_name}/200`} alt={blog.author_name} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{blog.author_name}</p>
              <div className="flex items-center space-x-2 text-slate-500 text-sm">
                <span>{new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span>•</span>
                <span>{Math.ceil(blog.content.length / 500)} min read</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <button 
              onClick={handleLike}
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-full transition-all ${blog.likedBy.includes(user?.id || '') ? 'bg-pink-50 text-pink-600 border border-pink-100' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
            >
              <Icons.Heart className={`w-5 h-5 ${blog.likedBy.includes(user?.id || '') ? 'fill-current' : ''}`} />
              <span className="font-bold">{blog.likes}</span>
            </button>
            <div className="flex items-center space-x-2 text-slate-500 font-medium">
              <Icons.Eye className="w-5 h-5" />
              <span>{blog.views}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      <div className="max-w-6xl mx-auto px-4 mb-16">
        <div className="aspect-[21/9] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
          <img src={blog.featured_image} alt={blog.title} className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 prose prose-slate prose-xl prose-indigo">
        <div 
          className="text-slate-800 leading-relaxed space-y-6"
          dangerouslySetInnerHTML={{ __html: blog.content }} 
        />
        
        <div className="mt-16 pt-12 border-t border-slate-100 flex flex-wrap gap-4 items-center">
          <p className="w-full text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Social Share</p>
          <button 
            onClick={shareOnTwitter}
            title="Share on X"
            className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-colors group"
          >
            <Icons.Twitter className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={shareOnLinkedIn}
            title="Share on LinkedIn"
            className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-colors group"
          >
            <Icons.Linkedin className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={toggleBookmark}
            title={isBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
            className={`p-3 rounded-xl transition-all group flex items-center space-x-2 ${isBookmarked ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'}`}
          >
            <Icons.Bookmark className={`w-5 h-5 group-hover:scale-110 transition-transform ${isBookmarked ? 'fill-current' : ''}`} />
            {isBookmarked && <span className="text-xs font-bold uppercase tracking-wider">Saved</span>}
          </button>
        </div>
      </main>

      {/* Comment Section */}
      <section className="max-w-3xl mx-auto px-4 mt-24">
        <div className="flex items-center space-x-3 mb-12">
          <Icons.MessageCircle className="w-7 h-7 text-indigo-600" />
          <h2 className="text-3xl font-bold text-slate-900">Conversations <span className="text-slate-400 font-medium">({comments.length})</span></h2>
        </div>

        {isAuthenticated ? (
          <form onSubmit={handleAddComment} className="mb-16 bg-white border border-slate-200 p-6 rounded-[2rem] shadow-sm">
            <div className="flex items-start space-x-4">
              <img src={user?.avatar} alt={user?.name} className="w-12 h-12 rounded-full ring-2 ring-indigo-50" />
              <div className="flex-grow">
                <textarea 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts on this article..."
                  className="w-full min-h-[120px] bg-slate-50 border-none rounded-2xl p-4 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
                  required
                />
                <div className="flex justify-end mt-4">
                  <button 
                    disabled={commenting || !newComment.trim()}
                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95 flex items-center space-x-2"
                  >
                    {commenting && <Icons.Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Post Comment</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-16 bg-slate-100 rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-200">
            <p className="text-slate-600 font-medium mb-6">Want to join the discussion? Log in to LuminaBlog to share your voice.</p>
            <Link to="/login" className="inline-block px-10 py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all">
              Sign In to Comment
            </Link>
          </div>
        )}

        <div className="space-y-8">
          {comments.map(comment => (
            <div key={comment.id} className="flex space-x-5 group animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex-shrink-0">
                <img src={comment.user_avatar} alt={comment.user_name} className="w-12 h-12 rounded-full object-cover" />
              </div>
              <div className="flex-grow">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-slate-900">{comment.user_name}</span>
                    <span className="text-slate-400 text-xs">{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  {user?.id === comment.user_id && (
                    <button 
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2"
                    >
                      <Icons.Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none p-5 text-slate-700 leading-relaxed">
                  {comment.comment}
                </div>
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <div className="text-center py-10 opacity-50 italic text-slate-400">
              Be the first to comment on this article.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
