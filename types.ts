
export enum Role {
  USER = 'user',
  MODEL = 'model',
  GM = 'gm',
}

export interface Message {
  role: Role;
  text: string;
  author?: string;
  imageUrl?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
}
