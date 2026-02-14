
import { Blog, User, UserRole, Comment } from '../types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    role: UserRole.ADMIN,
    avatar: 'https://picsum.photos/seed/alex/200',
    createdAt: new Date().toISOString()
  },
  {
    id: 'u2',
    name: 'Sarah Chen',
    email: 'sarah@example.com',
    role: UserRole.USER,
    avatar: 'https://picsum.photos/seed/sarah/200',
    createdAt: new Date().toISOString()
  }
];

export const MOCK_BLOGS: Blog[] = [
  {
    id: 'b1',
    title: 'The Future of AI in Web Development',
    slug: 'future-of-ai-web-dev',
    content: '<p>Artificial Intelligence is no longer a futuristic concept. It is here, transforming how we write code, design user interfaces, and optimize performance.</p><h2>The Shift to Intelligent Components</h2><p>Imagine components that adapt to user behavior in real-time...</p>',
    featured_image: 'https://picsum.photos/seed/tech/1200/600',
    author_id: 'u1',
    author_name: 'Alex Rivera',
    tags: ['AI', 'Tech', 'WebDev'],
    views: 1250,
    likes: 84,
    likedBy: ['u2'],
    createdAt: '2023-10-15T10:00:00Z',
    updatedAt: '2023-10-15T10:00:00Z'
  },
  {
    id: 'b2',
    title: 'Mastering Tailwind CSS for Modern UI',
    slug: 'mastering-tailwind-css',
    content: '<p>Tailwind CSS has changed the game for frontend developers. By providing a utility-first approach, it allows for rapid prototyping and highly consistent designs.</p><h2>Why Utility-First?</h2><p>Traditional CSS often leads to bloated stylesheets and naming fatigue...</p>',
    featured_image: 'https://picsum.photos/seed/css/1200/600',
    author_id: 'u2',
    author_name: 'Sarah Chen',
    tags: ['Design', 'CSS', 'Tailwind'],
    views: 890,
    likes: 45,
    likedBy: [],
    createdAt: '2023-11-02T14:30:00Z',
    updatedAt: '2023-11-02T14:30:00Z'
  },
  {
    id: 'b3',
    title: '10 Minimalist Home Office setups',
    slug: 'minimalist-office-setups',
    content: '<p>Productivity starts with your environment. A clean, minimalist workspace can significantly reduce stress and improve focus.</p>',
    featured_image: 'https://picsum.photos/seed/office/1200/600',
    author_id: 'u1',
    author_name: 'Alex Rivera',
    tags: ['Lifestyle', 'Productivity'],
    views: 3400,
    likes: 212,
    likedBy: ['u2'],
    createdAt: '2023-12-05T09:15:00Z',
    updatedAt: '2023-12-05T09:15:00Z'
  }
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'c1',
    blog_id: 'b1',
    user_id: 'u2',
    user_name: 'Sarah Chen',
    user_avatar: 'https://picsum.photos/seed/sarah/200',
    comment: 'Great insights! I really think AI will handle the boilerplate so we can focus on logic.',
    createdAt: '2023-10-16T08:00:00Z'
  }
];
