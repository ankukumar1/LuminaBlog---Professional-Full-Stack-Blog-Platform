
// Fix: Import types from types.ts instead of mockData.ts as they are not exported from mockData.ts
import { Blog, User, Comment } from '../types';
import { MOCK_BLOGS, MOCK_USERS, MOCK_COMMENTS } from './mockData';

class MockDatabase {
  private blogsKey = 'lumina_blogs';
  private usersKey = 'lumina_users';
  private commentsKey = 'lumina_comments';

  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(this.blogsKey)) {
      localStorage.setItem(this.blogsKey, JSON.stringify(MOCK_BLOGS));
    }
    if (!localStorage.getItem(this.usersKey)) {
      localStorage.setItem(this.usersKey, JSON.stringify(MOCK_USERS));
    }
    if (!localStorage.getItem(this.commentsKey)) {
      localStorage.setItem(this.commentsKey, JSON.stringify(MOCK_COMMENTS));
    }
  }

  // Blogs
  getBlogs(): Blog[] {
    return JSON.parse(localStorage.getItem(this.blogsKey) || '[]');
  }

  getBlogBySlug(slug: string): Blog | undefined {
    return this.getBlogs().find(b => b.slug === slug);
  }

  getBlogById(id: string): Blog | undefined {
    return this.getBlogs().find(b => b.id === id);
  }

  saveBlog(blog: Blog) {
    const blogs = this.getBlogs();
    const index = blogs.findIndex(b => b.id === blog.id);
    if (index > -1) {
      blogs[index] = blog;
    } else {
      blogs.push(blog);
    }
    localStorage.setItem(this.blogsKey, JSON.stringify(blogs));
  }

  deleteBlog(id: string) {
    const blogs = this.getBlogs().filter(b => b.id !== id);
    localStorage.setItem(this.blogsKey, JSON.stringify(blogs));
  }

  // Users
  getUsers(): User[] {
    return JSON.parse(localStorage.getItem(this.usersKey) || '[]');
  }

  getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email === email);
  }

  saveUser(user: User) {
    const users = this.getUsers();
    users.push(user);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  // Comments
  getComments(blogId: string): Comment[] {
    return JSON.parse(localStorage.getItem(this.commentsKey) || '[]')
      .filter((c: Comment) => c.blog_id === blogId);
  }

  addComment(comment: Comment) {
    const comments = JSON.parse(localStorage.getItem(this.commentsKey) || '[]');
    comments.push(comment);
    localStorage.setItem(this.commentsKey, JSON.stringify(comments));
  }

  deleteComment(id: string) {
    const comments = JSON.parse(localStorage.getItem(this.commentsKey) || '[]')
      .filter((c: Comment) => c.id !== id);
    localStorage.setItem(this.commentsKey, JSON.stringify(comments));
  }
}

export const db = new MockDatabase();
