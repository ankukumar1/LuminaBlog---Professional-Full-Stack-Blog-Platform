
import React from 'react';
import { Link } from 'react-router-dom';
import { Blog } from '../types';
import { Icons } from './Icons';

interface BlogCardProps {
  blog: Blog;
}

export const BlogCard: React.FC<BlogCardProps> = ({ blog }) => {
  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-indigo-200 transition-all hover:shadow-xl flex flex-col h-full">
      <Link to={`/blog/${blog.slug}`} className="relative h-56 overflow-hidden block">
        <img 
          src={blog.featured_image} 
          alt={blog.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {blog.tags.slice(0, 2).map(tag => (
            <span key={tag} className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest text-indigo-600 shadow-sm">
              {tag}
            </span>
          ))}
        </div>
      </Link>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center space-x-2 text-slate-500 text-xs mb-3">
          <Icons.Calendar className="w-3.5 h-3.5" />
          <span>{new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          <span>•</span>
          <span>{Math.ceil(blog.content.length / 500)} min read</span>
        </div>

        <Link to={`/blog/${blog.slug}`}>
          <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight mb-3 line-clamp-2">
            {blog.title}
          </h3>
        </Link>
        
        <p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-grow">
          {blog.content.replace(/<[^>]*>?/gm, '').substring(0, 150)}...
        </p>

        <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0">
               <img src={`https://picsum.photos/seed/${blog.author_name}/100`} alt={blog.author_name} className="w-full h-full rounded-full" />
            </div>
            <span className="text-sm font-semibold text-slate-700">{blog.author_name}</span>
          </div>
          
          <div className="flex items-center space-x-3 text-slate-400">
            <div className="flex items-center space-x-1">
              <Icons.Eye className="w-4 h-4" />
              <span className="text-xs">{blog.views}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icons.Heart className="w-4 h-4" />
              <span className="text-xs">{blog.likes}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
