
export interface HeadshotStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  previewUrl: string;
}

export type AppStep = 'upload' | 'style' | 'process' | 'edit';

export interface GeneratedImage {
  id: string;
  url: string;
  timestamp: number;
}
