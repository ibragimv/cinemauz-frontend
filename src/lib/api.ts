const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface Movie {
  id: string;
  title: string;
  original_title?: string;
  year?: number | string;
  tmdb_id?: number | string;
  poster_path?: string;
  backdrop_path?: string; // TMDB dan backdrop path
  backdrop?: string; // To'liq Backdrop URL
  description?: string;
  quality?: string;
  language?: string;
  rating?: number;
  genre?: string | string[];
  country?: string;
  is_premiere?: boolean;
  is_exclusive?: boolean;
  type: 'movie' | 'series';
  runtime?: number; // Davomiylik (minutda)
  duration?: number | string; // Davomiylik (minutda yoki string)
  director?: string;
  studio?: string;
  age_limit?: number | string;
  languages?: string | string[];
  seasons?: any[];
  parts?: any[];
  cast?: any[];
}

export interface Collection {
  id: string;
  title: string;
  items: Movie[];
}

export interface FilterParams {
  q?: string;
  genre?: string;
  year?: string | number;
  country?: string;
  language?: string;
  quality?: string;
  is_premiere?: boolean | string;
  is_exclusive?: boolean | string;
  sort?: string;
  order?: string;
  page?: number;
  limit?: number;
}

export interface FilterOptions {
  genres: string[];
  years: number[];
  countries: string[];
  languages: string[];
  qualities: string[];
}

export const getMoviePoster = (id: string | number) => `${API_URL}/movies/${id}/poster`;
export const getMovieBackdrop = (id: string | number) => `${API_URL}/movies/${id}/backdrop`;

export async function fetchMovies(params: FilterParams = {}): Promise<Movie[]> {
  try {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value.toString());
      }
    });

    const res = await fetch(`${API_URL}/movies?${query.toString()}`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    console.error('Fetch Error:', err);
    return [];
  }
}

export async function fetchFilters(): Promise<FilterOptions | null> {
  try {
    const res = await fetch(`${API_URL}/movies/filters`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.error('Fetch Filters Error:', err);
    return null;
  }
}

export async function fetchCollections(): Promise<Collection[]> {
  try {
    const res = await fetch(`${API_URL}/movies/collections`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    console.error('Fetch Collections Error:', err);
    return [];
  }
}

export async function fetchMovieById(id: string): Promise<Movie | null> {
  try {
    const res = await fetch(`${API_URL}/movies/${id}`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.error(`Fetch Movie ${id} Error:`, err);
    return null;
  }
}

export async function fetchRelatedMovies(id: string): Promise<Movie[]> {
  try {
    const res = await fetch(`${API_URL}/movies/${id}/related`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    console.error(`Fetch Related Movies ${id} Error:`, err);
    return [];
  }
}

export async function getTrendingMovies(): Promise<Movie[]> {
  try {
    const res = await fetch(`${API_URL}/movies/trending-weekly`);
    const json = await res.json();
    return json.success ? json.data : [];
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
}

export async function searchMovies(query: string): Promise<Movie[]> {
  try {
    const res = await fetch(`${API_URL}/movies?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    console.error('Search Error:', err);
    return [];
  }
}

export async function createInvoice(plan: string, userId: string, telegramId?: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/payments/create-invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, userId, telegramId })
    });
    const data = await res.json();
    return data.success ? data.invoiceLink : null;
  } catch (err) {
    console.error('Create Invoice Error:', err);
    return null;
  }
}

export async function fetchComments(movieId: string): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/comments/${movieId}`, { cache: 'no-store' });
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (err) {
    console.error('Fetch Comments Error:', err);
    return [];
  }
}

export async function postComment(comment: {
  movieId: string;
  userId: string;
  userName: string;
  photoUrl?: string;
  text: string;
  replyTo?: string;
}): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comment)
    });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.error('Post Comment Error:', err);
    return null;
  }
}

export async function deleteComment(commentId: string, userId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/comments/${commentId}?userId=${userId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    return data.success;
  } catch (err) {
    console.error('Delete Comment Error:', err);
    return false;
  }
}

export async function toggleReactionComment(commentId: string, userId: string, type: 'like' | 'dislike'): Promise<any> {
  try {
    const res = await fetch(`${API_URL}/comments/${commentId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, type })
    });
    const data = await res.json();
    return data.success ? data.data : null;
  } catch (err) {
    console.error('Reaction Comment Error:', err);
    return null;
  }
}
