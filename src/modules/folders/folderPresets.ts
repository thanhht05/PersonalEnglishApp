import type { LucideIcon } from 'lucide-react';
import {
  Folder,
  MessageCircle,
  Briefcase,
  Plane,
  BookOpen,
  Utensils,
  Laptop,
  Film,
  GraduationCap,
  Heart,
} from 'lucide-react';

export interface FolderIconOption {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const FOLDER_ICONS: FolderIconOption[] = [
  { key: 'folder', label: 'Mặc định', icon: Folder },
  { key: 'message-circle', label: 'Giao tiếp', icon: MessageCircle },
  { key: 'briefcase', label: 'Công việc', icon: Briefcase },
  { key: 'plane', label: 'Du lịch', icon: Plane },
  { key: 'book-open', label: 'Đọc sách', icon: BookOpen },
  { key: 'utensils', label: 'Đồ ăn', icon: Utensils },
  { key: 'laptop', label: 'Công nghệ', icon: Laptop },
  { key: 'film', label: 'Phim ảnh', icon: Film },
  { key: 'graduation-cap', label: 'Học thuật', icon: GraduationCap },
  { key: 'heart', label: 'Đời sống', icon: Heart },
];

export const FOLDER_COLORS: string[] = [
  '#4F46E5', // Indigo
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#F43F5E', // Rose
  '#8B5CF6', // Violet
  '#14B8A6', // Teal
  '#EA580C', // Orange
];

const iconMap = new Map<string, LucideIcon>(FOLDER_ICONS.map((opt) => [opt.key, opt.icon]));

export function getFolderIcon(key: string): LucideIcon {
  return iconMap.get(key) ?? Folder;
}
