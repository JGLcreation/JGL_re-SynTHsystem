export enum Role {
  STUDENT = 'Student',
  FACULTY = 'Faculty',
  ADMIN = 'Administrator'
}

export enum ProjectStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  REVISION = 'Revision Required',
  ARCHIVED = 'Archived'
}

export interface User {
  id: string;
  username: string;
  role: Role;
  fullName: string;
  approved?: boolean;
}

export interface Project {
  id: string;
  title: string;
  author: string;
  year: string;
  course?: string;
  keywords: string[];
  description: string;
  pdfUrl: string | null;
  sourceUrl: string | null;
  status: ProjectStatus;
  uploadedBy: string;
  advisorId?: string;
  advisorName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  action: string;
  userId: string | null;
  details: string;
  level: 'INFO' | 'WARN' | 'ERROR';
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}
