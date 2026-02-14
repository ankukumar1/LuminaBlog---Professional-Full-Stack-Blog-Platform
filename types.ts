
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  featured_image: string;
  author_id: string;
  author_name: string;
  tags: string[];
  views: number;
  likes: number;
  likedBy: string[]; // User IDs
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  blog_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  comment: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
