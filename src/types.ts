export interface User {
  id: string;
  username: string;
  major?: number | null;
  major_name?: string;
  courses?: number[];
  bio?: string;
  avatar_url?: string;
}

export interface Group {
  study_group_id: string;
  title: string;
  description: string;
  owner: string;
}

export interface Message {
  message_id: string;
  sender: string;
  study_group: string;
  time_created: string;
  time_updated: string;
  content: string;
}

export interface WhiteboardShape {
  id: string;
  type: 'rect' | 'circle' | 'line';
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  points?: number[];
  stroke: string;
  strokeWidth: number;
}