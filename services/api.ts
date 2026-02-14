
import { db } from './db';
import { Blog, User, Comment, UserRole } from '../types';

// Utility for delays to simulate network
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Generates an SEO-friendly slug from a string.
 * Handles accent normalization, character stripping, and hyphen cleaning.
 */
const slugify = (text: string, existingSlugs: string[] = []) => {
  let slug = text
    .toString()
    .normalize('NFD')                   // Separate accents from letters
    .replace(/[\u0300-\u036f]/g, '')   // Remove separated accents
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')          // Remove non-word chars (except spaces and hyphens)
    .replace(/[\s_-]+/g, '-')          // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-')               // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '');          // Remove leading/trailing hyphens

  if (!slug) slug = 'post';

  let finalSlug = slug;
  let counter = 1;
  // Ensure uniqueness among existing slugs
  while (existingSlugs.includes(finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  return finalSlug;
};

export const api = {
  auth: {
    login: async (email: string, pass: string) => {
      await delay(800);
      const user = db.getUserByEmail(email);
      if (user) {
        return { user, token: `fake-jwt-${user.id}` };
      }
      throw new Error('Invalid credentials');
    },
    register: async (name: string, email: string) => {
      await delay(1000);
      const existing = db.getUserByEmail(email);
      if (existing) throw new Error('Email already exists');
      
      const newUser: User = {
        id: `u${Date.now()}`,
        name,
        email,
        role: UserRole.USER,
        avatar: `https://picsum.photos/seed/${name}/200`,
        createdAt: new Date().toISOString()
      };
      db.saveUser(newUser);
      return { user: newUser, token: `fake-jwt-${newUser.id}` };
    },
    getMe: async (token: string) => {
      await delay(500);
      const id = token.replace('fake-jwt-', '');
      const user = db.getUserById(id);
      if (!user) throw new Error('Unauthorized');
      return user;
    }
  },

  blogs: {
    getAll: async (params: { q?: string; tag?: string } = {}) => {
      await delay(600);
      let blogs = db.getBlogs();
      if (params.q) {
        const q = params.q.toLowerCase();
        blogs = blogs.filter(b => b.title.toLowerCase().includes(q) || b.content.toLowerCase().includes(q));
      }
      if (params.tag) {
        blogs = blogs.filter(b => b.tags.includes(params.tag!));
      }
      return blogs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    getBySlug: async (slug: string) => {
      await delay(400);
      const blog = db.getBlogBySlug(slug);
      if (!blog) throw new Error('Blog not found');
      // Increment views
      blog.views += 1;
      db.saveBlog(blog);
      return blog;
    },
    create: async (data: Partial<Blog>, userId: string, userName: string) => {
      await delay(1200);
      const blogs = db.getBlogs();
      const existingSlugs = blogs.map(b => b.slug);
      
      const title = data.title || 'Untitled Post';
      const slug = slugify(title, existingSlugs);

      const newBlog: Blog = {
        id: `b${Date.now()}`,
        title: title,
        slug: slug,
        content: data.content || '',
        featured_image: data.featured_image || 'https://picsum.photos/seed/default/1200/600',
        author_id: userId,
        author_name: userName,
        tags: data.tags || [],
        views: 0,
        likes: 0,
        likedBy: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.saveBlog(newBlog);
      return newBlog;
    },
    update: async (id: string, data: Partial<Blog>) => {
      await delay(1000);
      const existing = db.getBlogById(id);
      if (!existing) throw new Error('Blog not found');
      
      const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
      
      // If title is changing, we could potentially update slug, 
      // but for SEO it's often better to keep the original slug once published.
      // For this system, we'll keep the slug fixed after creation unless explicitly allowed otherwise.
      
      db.saveBlog(updated);
      return updated;
    },
    delete: async (id: string) => {
      await delay(1000);
      db.deleteBlog(id);
      return true;
    },
    toggleLike: async (blogId: string, userId: string) => {
      await delay(300);
      const blog = db.getBlogById(blogId);
      if (!blog) throw new Error('Blog not found');
      
      const hasLiked = blog.likedBy.includes(userId);
      if (hasLiked) {
        blog.likedBy = blog.likedBy.filter(id => id !== userId);
        blog.likes -= 1;
      } else {
        blog.likedBy.push(userId);
        blog.likes += 1;
      }
      db.saveBlog(blog);
      return blog;
    }
  },

  comments: {
    getByBlog: async (blogId: string) => {
      await delay(400);
      return db.getComments(blogId);
    },
    add: async (blogId: string, userId: string, userName: string, text: string) => {
      await delay(500);
      const user = db.getUserById(userId);
      const newComment: Comment = {
        id: `c${Date.now()}`,
        blog_id: blogId,
        user_id: userId,
        user_name: userName,
        user_avatar: user?.avatar,
        comment: text,
        createdAt: new Date().toISOString()
      };
      db.addComment(newComment);
      return newComment;
    },
    delete: async (id: string) => {
      await delay(500);
      db.deleteComment(id);
      return true;
    }
  }
};
