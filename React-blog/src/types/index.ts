export interface User {
  id: string;
  email: string;
  name?: string | null;
  role: 'USER' | 'ADMIN' | 'EDITOR';
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  published: boolean;
  featured: boolean;
  coverImage?: string | null;
  authorId: string;
  author: User;
  categories: Category[];
  tags: Tag[];
  views: number;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  status: 'PENDING' | 'APPROVED' | 'SPAM' | 'REJECTED';
  postId: string;
  post: Post;
  authorId?: string | null;
  author?: User | null;
  authorName?: string | null;
  authorEmail?: string | null;
  authorIp?: string | null;
  parentId?: string | null;
  parent?: Comment | null;
  replies?: Comment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BannedIP {
  id: string;
  ipAddress: string;
  reason?: string | null;
  expiresAt?: Date | null;
  createdAt: Date;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
