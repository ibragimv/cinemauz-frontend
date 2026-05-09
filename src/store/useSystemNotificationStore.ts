import { create } from 'zustand';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface SystemNotification {
  id: number;
  title: string;
  message: string;
  date: string;
  type: 'simple' | 'movie';
  movieId?: string;
  movieTitle?: string;
  moviePoster?: string;
  movieGenre?: string[];
}

interface SystemNotificationState {
  notifications: SystemNotification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: () => void;
}

export const useSystemNotificationStore = create<SystemNotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_URL}/notifications`);
      if (res.data.success) {
        const lastRead = localStorage.getItem('last_read_notif') || '0';
        const unread = res.data.data.filter((n: any) => n.id > parseInt(lastRead)).length;
        
        set({ 
          notifications: res.data.data.sort((a: any, b: any) => b.id - a.id), 
          unreadCount: unread 
        });
      }
    } catch (err) {
      console.error('Fetch System Notifications Error:', err);
    } finally {
      set({ loading: false });
    }
  },

  markAsRead: () => {
    const { notifications } = get();
    if (notifications.length > 0) {
      const latestId = Math.max(...notifications.map(n => n.id));
      localStorage.setItem('last_read_notif', latestId.toString());
      set({ unreadCount: 0 });
    }
  }
}));
