export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  university: string;
  program: string;
  streak: number;
  profilePicture?: string;
}

export interface Folder {
  id: string;
  name: string;
  university: string;
  program: string;
  color?: string;
  parentId?: string | null;
}

export interface ContentItem {
  id: string;
  title: string;
  type: 'video' | 'book' | 'link' | 'pdf';
  url: string;
  university: string;
  program: string;
  uploadedBy: string;
  createdAt: string;
  folderId?: string; // Link to a folder
}

export interface PopularClass {
  id: string;
  title: string;
  videos: number;
  color: string;
  textColor: string;
  icon: string;
  teacher: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  reads: number;
  color: string;
  icon: string;
}

export interface University {
  name: string;
  programs: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  groundingMetadata?: any;
}

export interface StudySession {
  date: string;
  hours: number;
}