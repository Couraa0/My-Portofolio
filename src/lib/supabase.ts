import { createClient } from '@supabase/supabase-js';
import { logActivity } from './logger';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || 'admin';

const PUBLIC_READ_CACHE_TTL_MS = 120_000; // 2 min fresh in-memory + session TTL
const PUBLIC_READ_SWR_MAX_AGE_MS = 600_000; // 10 min stale-while-revalidate window
const SWR_STORAGE_PREFIX = 'rakha_db_swr_v1:';
const publicReadCache = new Map<string, { expiresAt: number; promise: Promise<unknown> }>();

function readSwrStorage<T>(key: string): { savedAt: number; ttlMs: number; data: T } | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(SWR_STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: number; ttlMs?: number; data?: T };
    if (typeof parsed?.savedAt !== 'number' || !('data' in parsed)) return null;
    return {
      savedAt: parsed.savedAt,
      ttlMs: typeof parsed.ttlMs === 'number' ? parsed.ttlMs : PUBLIC_READ_CACHE_TTL_MS,
      data: parsed.data as T,
    };
  } catch {
    return null;
  }
}

function writeSwrStorage<T>(key: string, data: T, ttlMs: number): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(
      SWR_STORAGE_PREFIX + key,
      JSON.stringify({ savedAt: Date.now(), ttlMs, data })
    );
  } catch {
    // Ignore storage quota / private mode limits
  }
}

export function invalidatePublicCacheKey(key: string): void {
  publicReadCache.delete(key);
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SWR_STORAGE_PREFIX + key);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearPublicReadCache(): void {
  publicReadCache.clear();
  try {
    if (typeof sessionStorage !== 'undefined') {
      const toRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith(SWR_STORAGE_PREFIX)) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => sessionStorage.removeItem(k));
    }
  } catch {
    // Ignore storage errors
  }
}

function cachedPublicRead<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = PUBLIC_READ_CACHE_TTL_MS
): Promise<T> {
  if (import.meta.env.MODE === 'test') {
    return fetcher();
  }
  const now = Date.now();
  const hit = publicReadCache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.promise as Promise<T>;
  }

  const refreshInBackground = (): Promise<T> => {
    const netPromise = fetcher()
      .then((res) => {
        writeSwrStorage(key, res, ttlMs);
        publicReadCache.set(key, {
          expiresAt: Date.now() + ttlMs,
          promise: Promise.resolve(res),
        });
        return res;
      })
      .catch((err) => {
        publicReadCache.delete(key);
        throw err;
      });
    return netPromise;
  };

  const stored = readSwrStorage<T>(key);
  if (stored) {
    const age = now - stored.savedAt;
    if (age < stored.ttlMs) {
      const resolved = Promise.resolve(stored.data);
      publicReadCache.set(key, {
        expiresAt: stored.savedAt + stored.ttlMs,
        promise: resolved,
      });
      return resolved;
    }
    if (age < PUBLIC_READ_SWR_MAX_AGE_MS) {
      const resolved = Promise.resolve(stored.data);
      publicReadCache.set(key, {
        expiresAt: now + 5_000,
        promise: resolved,
      });
      void refreshInBackground().catch(() => {});
      return resolved;
    }
  }

  const promise = refreshInBackground();
  publicReadCache.set(key, {
    expiresAt: now + ttlMs,
    promise,
  });
  return promise;
}

const notifyPortfolioDataUpdated = () => {
  clearPublicReadCache();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('portfolioDataUpdated'));
  }
};

const notifySupabaseReadError = (table: string, error: unknown) => {
  if (import.meta.env.DEV) {
    console.warn(`[Supabase:${table}]`, error);
  }
};

// ===================== TYPES =====================

export interface Project {
  id?: string;
  title: string;
  category: string[];
  description: string;
  role?: string;
  tech: string[];
  live_url?: string;
  github_url?: string;
  featured?: boolean;
  color?: 'violet' | 'rose' | 'emerald' | 'amber' | 'cyan' | 'indigo';
  image_url?: string;
  live_url_label?: string;
  additional_desc?: string;
  project_output?: string[];
  created_at?: string;
}

export interface ProjectCategory {
  id?: string;
  name: string;
  created_at?: string;
}

export interface Achievement {
  id?: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id?: string;
  credential_url?: string;
  images?: string[];
  type: string;
  category: string;
  created_at?: string;
}

export interface Competition {
  id?: string;
  title: string;
  role: string;
  award: string;
  project: string;
  skills: string[];
  what_was_built: string;
  impact_achievements: string[];
  period: string;
  sort_order?: number;
  created_at?: string;
  logo_url?: string;
}

export interface Experience {
  id?: string;
  company: string;
  role: string;
  period: string;
  location: string;
  logo_url?: string;
  description: string[];
  tools?: string[];
  sort_order?: number;
  created_at?: string;
  competitions?: Competition[];
}

export interface Education {
  id?: string;
  degree: string;
  school: string;
  location: string;
  period: string;
  gpa: string;
  logo_url?: string;
  description?: string;
  sort_order?: number;
  created_at?: string;
}

// ===================== PROJECTS =====================

export const getProjects = async (): Promise<Project[]> =>
  cachedPublicRead('projects', async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      notifySupabaseReadError('projects', error);
      throw error;
    }
    return data || [];
  });

export const createProject = async (project: Omit<Project, 'id' | 'created_at'>): Promise<Project> => {
  const { data, error } = await supabase
    .from('projects')
    .insert([project])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Project Baru "${data.title}"`,
    details: `Kategori: ${data.category?.join(', ')} | Tech: ${data.tech?.join(', ')}`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateProject = async (id: string, project: Partial<Project>): Promise<Project> => {
  const { data, error } = await supabase
    .from('projects')
    .update(project)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Project "${data.title}"`,
    details: `ID: ${id}`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteProject = async (id: string): Promise<void> => {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Project ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== PROJECT CATEGORIES =====================

export const getProjectCategories = async (): Promise<ProjectCategory[]> =>
  cachedPublicRead('project_categories', async () => {
    const { data, error } = await supabase
      .from('project_categories')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      notifySupabaseReadError('project_categories', error);
      throw error;
    }
    return data || [];
  });

export const createProjectCategory = async (category: Omit<ProjectCategory, 'id' | 'created_at'>): Promise<ProjectCategory> => {
  const { data, error } = await supabase
    .from('project_categories')
    .insert([category])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Kategori Baru "${data.name}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateProjectCategory = async (id: string, category: Partial<ProjectCategory>): Promise<ProjectCategory> => {
  const { data, error } = await supabase
    .from('project_categories')
    .update(category)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Kategori "${data.name}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteProjectCategory = async (id: string): Promise<void> => {
  const { error } = await supabase.from('project_categories').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Kategori ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== ACHIEVEMENTS =====================

export const getAchievements = async (): Promise<Achievement[]> =>
  cachedPublicRead('achievements', async () => {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      notifySupabaseReadError('achievements', error);
      throw error;
    }
    return data || [];
  });

export const createAchievement = async (achievement: Omit<Achievement, 'id' | 'created_at'>): Promise<Achievement> => {
  const { data, error } = await supabase
    .from('achievements')
    .insert([achievement])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Sertifikasi/Prestasi "${data.title}"`,
    details: `Penerbit: ${data.issuer}`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateAchievement = async (id: string, achievement: Partial<Achievement>): Promise<Achievement> => {
  const { data, error } = await supabase
    .from('achievements')
    .update(achievement)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Prestasi "${data.title}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteAchievement = async (id: string): Promise<void> => {
  const { error } = await supabase.from('achievements').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Prestasi ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== EXPERIENCES =====================

export const getExperiences = async (): Promise<Experience[]> =>
  cachedPublicRead('experiences', async () => {
    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) {
      notifySupabaseReadError('experiences', error);
      throw error;
    }
    return data || [];
  });

export const createExperience = async (exp: Omit<Experience, 'id' | 'created_at'>): Promise<Experience> => {
  const { data, error } = await supabase
    .from('experiences')
    .insert([exp])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Pengalaman "${data.company} - ${data.role}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateExperience = async (id: string, exp: Partial<Experience>): Promise<Experience> => {
  const { data, error } = await supabase
    .from('experiences')
    .update(exp)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Pengalaman "${data.company}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteExperience = async (id: string): Promise<void> => {
  const { error } = await supabase.from('experiences').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Pengalaman ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== COMPETITIONS =====================

export const getCompetitions = async (): Promise<Competition[]> =>
  cachedPublicRead('competitions', async () => {
    const { data, error } = await supabase
      .from('competitions')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) {
      notifySupabaseReadError('competitions', error);
      throw error;
    }
    return data || [];
  });

export const createCompetition = async (comp: Omit<Competition, 'id' | 'created_at'>): Promise<Competition> => {
  const { data, error } = await supabase
    .from('competitions')
    .insert([comp])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Kompetisi "${data.title}"`,
    details: `Award: ${data.award}`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateCompetition = async (id: string, comp: Partial<Competition>): Promise<Competition> => {
  const { data, error } = await supabase
    .from('competitions')
    .update(comp)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Kompetisi "${data.title}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteCompetition = async (id: string): Promise<void> => {
  const { error } = await supabase.from('competitions').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Kompetisi ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== EDUCATION =====================

export const getEducation = async (): Promise<Education[]> =>
  cachedPublicRead('education', async () => {
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) {
      notifySupabaseReadError('education', error);
      throw error;
    }
    return data || [];
  });

export const createEducation = async (edu: Omit<Education, 'id' | 'created_at'>): Promise<Education> => {
  const { data, error } = await supabase
    .from('education')
    .insert([edu])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Pendidikan "${data.school}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateEducation = async (id: string, edu: Partial<Education>): Promise<Education> => {
  const { data, error } = await supabase
    .from('education')
    .update(edu)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Pendidikan "${data.school}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteEducation = async (id: string): Promise<void> => {
  const { error } = await supabase.from('education').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Pendidikan ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== STORAGE =====================

const compressImage = (file: File, maxW = 1000, maxH = 1000, quality = 0.8): Promise<File> => {
  return new Promise((resolve) => {
    // Only compress image files
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Resize if it exceeds max bounds
        if (width > maxW || height > maxH) {
          if (width > height) {
            height = Math.round((height * maxW) / width);
            width = maxW;
          } else {
            width = Math.round((width * maxH) / height);
            height = maxH;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        // Clear and draw image
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG with quality
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + '.jpg', {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
};

export const STORAGE_BUCKETS = {
  projects: 'projects',
  achievements: 'achievements',
  experiences: 'experiences',
  competitions: 'competitions',
  education: 'education',
  cv: 'cv',
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export const uploadImage = async (
  bucket: StorageBucket,
  file: File,
  fileName: string
): Promise<string> => {
  // Compress image before uploading
  let finalFile = file;
  try {
    finalFile = await compressImage(file);
  } catch (err) {
    console.warn("Client-side image compression failed, uploading original:", err);
  }

  const fileExt = finalFile.name.split('.').pop();
  const filePath = `${fileName}-${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, finalFile, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Storage: Upload Gambar "${finalFile.name}"`,
    details: `Bucket: ${bucket} | Path: ${filePath}`,
  });
  return data.publicUrl;
};

export const deleteImage = async (
  bucket: StorageBucket,
  url: string
): Promise<void> => {
  const filePath = url.split('/').pop();
  if (!filePath) return;
  await supabase.storage.from(bucket).remove([filePath]);
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Storage: Hapus Gambar "${filePath}"`,
    details: `Bucket: ${bucket}`,
  });
};

// ===================== CV SETTINGS =====================

export interface CVSettings {
  id: string;
  url: string;
  description?: string;
  updated_at?: string;
}

export const getCVSettings = async (): Promise<CVSettings[]> =>
  cachedPublicRead('cv_settings', async () => {
    const { data, error } = await supabase
      .from('cv_settings')
      .select('*');
    if (error) {
      notifySupabaseReadError('cv_settings', error);
      throw error;
    }
    return data || [];
  });

export const updateCVSettings = async (id: string, url: string): Promise<CVSettings> => {
  const { data, error } = await supabase
    .from('cv_settings')
    .update({ url, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Memperbarui Link Dokumen CV/Resume`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const uploadCV = async (
  file: File,
  fileName: string
): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  const filePath = `${fileName}-${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.cv)
    .upload(filePath, file, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(STORAGE_BUCKETS.cv).getPublicUrl(filePath);
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Storage: Upload CV "${file.name}"`,
    details: `Bucket: ${STORAGE_BUCKETS.cv} | Path: ${filePath}`,
  });
  return data.publicUrl;
};

export const deleteCVFile = async (url: string): Promise<void> => {
  if (!url) return;
  try {
    if (url.includes(`/storage/v1/object/public/${STORAGE_BUCKETS.cv}/`)) {
      const parts = url.split(`/public/${STORAGE_BUCKETS.cv}/`);
      if (parts.length >= 2 && parts[1]) {
        await supabase.storage.from(STORAGE_BUCKETS.cv).remove([parts[1]]);
      }
      return;
    }
    // Backward compatibility: clean up legacy CV files stored under achievements/cv/
    if (url.includes('/storage/v1/object/public/achievements/cv/')) {
      const parts = url.split('/public/achievements/');
      if (parts.length >= 2 && parts[1]) {
        await supabase.storage.from(STORAGE_BUCKETS.achievements).remove([parts[1]]);
      }
    }
  } catch (e) {
    console.error('Error deleting old CV file:', e);
  }
};

// ===================== CONTACT MESSAGES =====================

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  status?: 'unread' | 'replied';
  replied_via?: 'email' | 'whatsapp' | null;
  replied_at?: string | null;
  created_at?: string;
}

export const normalizeWhatsAppNumber = (phone?: string | null): string | null => {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  if (digits.startsWith('62')) return digits;
  return digits;
};

export const getContactMessages = async (): Promise<ContactMessage[]> => {
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    notifySupabaseReadError('contact_messages', error);
    throw error;
  }
  return data || [];
};

export const createContactMessage = async (
  msg: Omit<ContactMessage, 'id' | 'status' | 'replied_via' | 'replied_at' | 'created_at'>
): Promise<ContactMessage> => {
  const payload = {
    name: msg.name.trim(),
    email: msg.email.trim(),
    phone: msg.phone?.trim() || null,
    subject: msg.subject?.trim() || null,
    message: msg.message.trim(),
    status: 'unread' as const,
  };
  // Jangan pakai .select() di sini karena policy SELECT hanya untuk admin (authenticated).
  // Pengunjung anonim boleh INSERT (public), tetapi .select() akan memicu error RLS 42501.
  const { error } = await supabase
    .from('contact_messages')
    .insert([payload]);
  if (error) throw error;
  return payload as ContactMessage;
};

export const updateContactMessageStatus = async (
  id: string,
  status: 'unread' | 'replied',
  repliedVia?: 'email' | 'whatsapp' | null
): Promise<ContactMessage> => {
  const updatePayload =
    status === 'replied'
      ? {
          status,
          replied_via: repliedVia ?? null,
          replied_at: new Date().toISOString(),
        }
      : {
          status,
          replied_via: null,
          replied_at: null,
        };
  const { data, error } = await supabase
    .from('contact_messages')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteContactMessage = async (id: string): Promise<void> => {
  const { error } = await supabase.from('contact_messages').delete().eq('id', id);
  if (error) throw error;
};

// ===================== SOCIAL FEED =====================

export interface SocialPost {
  id?: string;
  platform: 'linkedin' | 'instagram';
  label: string;
  // For LinkedIn: embed URL like https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:XXXXX?collapsed=1
  // For Instagram: permalink like https://www.instagram.com/p/SHORTCODE/
  embed_url: string;
  sort_order?: number;
  active?: boolean;
  created_at?: string;
}

export const getSocialPosts = async (): Promise<SocialPost[]> =>
  cachedPublicRead('social_posts', async () => {
    const { data, error } = await supabase
      .from('social_posts')
      .select('*')
      .eq('active', true)
      .order('sort_order', { ascending: true });
    if (error) {
      notifySupabaseReadError('social_posts', error);
      throw error;
    }
    return data || [];
  });

export const getAllSocialPosts = async (): Promise<SocialPost[]> => {
  const { data, error } = await supabase
    .from('social_posts')
    .select('*')
    .order('platform', { ascending: true })
    .order('sort_order', { ascending: true });
  if (error) {
    notifySupabaseReadError('social_posts', error);
    throw error;
  }
  return data || [];
};

export const createSocialPost = async (post: Omit<SocialPost, 'id' | 'created_at'>): Promise<SocialPost> => {
  const { data, error } = await supabase
    .from('social_posts')
    .insert([post])
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'SUCCESS',
    action: `Database: Menambah Social Post "${post.label}" (${post.platform})`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const updateSocialPost = async (id: string, post: Partial<SocialPost>): Promise<SocialPost> => {
  const { data, error } = await supabase
    .from('social_posts')
    .update(post)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'INFO',
    action: `Database: Memperbarui Social Post "${data.label}"`,
  });
  notifyPortfolioDataUpdated();
  return data;
};

export const deleteSocialPost = async (id: string): Promise<void> => {
  const { error } = await supabase.from('social_posts').delete().eq('id', id);
  if (error) throw error;
  logActivity({
    category: 'SYSTEM',
    level: 'WARNING',
    action: `Database: Menghapus Social Post ID "${id}"`,
  });
  notifyPortfolioDataUpdated();
};

// ===================== MAINTENANCE SETTINGS =====================

export interface MaintenanceSettings {
  id: string;
  is_enabled: boolean;
  title: string;
  message: string;
  estimated_end?: string | null;
  apply_to_bio?: boolean;
  show_contact_links?: boolean;
  updated_at?: string;
}

export const DEFAULT_MAINTENANCE_SETTINGS: MaintenanceSettings = {
  id: 'global',
  is_enabled: false,
  title: "We're Upgrading Things!",
  message:
    "Rakha's portfolio is currently undergoing scheduled maintenance & system upgrades. Please check back again shortly.",
  estimated_end: null,
  apply_to_bio: false,
  show_contact_links: true,
};

export const isMissingMaintenanceTableError = (err: unknown): boolean => {
  const e = err as { code?: string; message?: string } | null;
  if (!e) return false;
  return (
    e.code === '42P01' ||
    e.code === 'PGRST205' ||
    e.code === 'PGRST116' ||
    Boolean(e.message?.includes('relation') || e.message?.includes('does not exist') || e.message?.includes('schema cache'))
  );
};

export interface GuestbookMessageRow {
  id: string;
  name: string;
  text: string;
  created_at: string;
  reactions: number;
  reply?: string;
}

export const getGuestbookMessages = async (limit = 100): Promise<GuestbookMessageRow[]> =>
  cachedPublicRead('guestbook', async () => {
    const { data, error } = await supabase
      .from('guestbook')
      .select('id, name, text, created_at, reactions, reply')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {
      notifySupabaseReadError('guestbook', error);
      throw error;
    }
    return (data || []) as GuestbookMessageRow[];
  }, 60_000);

export const getMaintenanceSettings = async (): Promise<MaintenanceSettings> =>
  cachedPublicRead('maintenance_settings', async () => {
    const { data, error } = await supabase
      .from('maintenance_settings')
      .select('*')
      .eq('id', 'global')
      .maybeSingle();
    if (error) {
      if (!isMissingMaintenanceTableError(error)) {
        notifySupabaseReadError('maintenance_settings', error);
      }
      throw error;
    }
    return data ? { ...DEFAULT_MAINTENANCE_SETTINGS, ...data } : DEFAULT_MAINTENANCE_SETTINGS;
  }, 25_000);

export const updateMaintenanceSettings = async (
  settings: Partial<Omit<MaintenanceSettings, 'id'>>
): Promise<MaintenanceSettings> => {
  const payload: MaintenanceSettings = {
    ...DEFAULT_MAINTENANCE_SETTINGS,
    ...settings,
    id: 'global',
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('maintenance_settings')
    .upsert([payload], { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;

  logActivity({
    category: 'SYSTEM',
    level: payload.is_enabled ? 'WARNING' : 'SUCCESS',
    action: payload.is_enabled
      ? 'Sistem: Mengaktifkan Mode Maintenance'
      : 'Sistem: Menonaktifkan Mode Maintenance (Website Online)',
    details: `Bio ikut maintenance: ${payload.apply_to_bio ? 'Ya' : 'Tidak'} | Title: ${payload.title}`,
  });

  invalidatePublicCacheKey('maintenance_settings');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('maintenanceUpdated', { detail: data }));
  }

  return data;
};

// ===================== DATABASE & STORAGE USAGE =====================

export interface TableUsage {
  table: string;
  rows: number;
  bytes: number;
}

export interface BucketUsage {
  bucket: string;
  files: number;
  bytes: number;
}

export interface SupabaseUsageSummary {
  dbBytes: number;
  dbLimitBytes: number;
  totalRows: number;
  tables: TableUsage[];
  storageBytes: number;
  storageLimitBytes: number;
  totalFiles: number;
  buckets: BucketUsage[];
  source: 'rpc' | 'client';
  measuredAt: string;
}

export const SUPABASE_FREE_DB_LIMIT_BYTES = 500 * 1024 * 1024; // 500 MB
export const SUPABASE_FREE_STORAGE_LIMIT_BYTES = 1024 * 1024 * 1024; // 1 GB

const PORTFOLIO_TABLES = [
  'projects',
  'project_categories',
  'achievements',
  'experiences',
  'competitions',
  'education',
  'cv_settings',
  'social_posts',
  'guestbook',
  'contact_messages',
  'website_logs',
  'maintenance_settings',
] as const;

const KNOWN_STORAGE_BUCKETS: readonly StorageBucket[] = [
  STORAGE_BUCKETS.projects,
  STORAGE_BUCKETS.achievements,
  STORAGE_BUCKETS.experiences,
  STORAGE_BUCKETS.competitions,
  STORAGE_BUCKETS.education,
  STORAGE_BUCKETS.cv,
];

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? value.toFixed(exp === 0 ? 0 : 1) : value.toFixed(2)} ${units[exp]}`;
};

const utf8ByteLength = (value: unknown): number => {
  const serialized = JSON.stringify(value) ?? '';
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(serialized).length;
  }
  return serialized.length;
};

interface StorageObjectEntry {
  name: string;
  id?: string | null;
  metadata?: { size?: number } | null;
}

const listBucketRecursive = async (
  bucket: string,
  prefix = '',
  depth = 0
): Promise<{ files: number; bytes: number }> => {
  if (depth > 3) return { files: 0, bytes: 0 };

  const { data, error } = await supabase.storage
    .from(bucket)
    .list(prefix, { limit: 1000, offset: 0 });

  if (error || !Array.isArray(data)) {
    return { files: 0, bytes: 0 };
  }

  let files = 0;
  let bytes = 0;
  const subfolders: string[] = [];

  for (const entry of data as StorageObjectEntry[]) {
    if (!entry.name || entry.name === '.emptyFolderPlaceholder') continue;
    // Storage folders typically have id === null and no metadata.size
    if (entry.id === null || entry.metadata == null) {
      subfolders.push(prefix ? `${prefix}/${entry.name}` : entry.name);
    } else {
      files += 1;
      const fileSize = typeof entry.metadata.size === 'number' ? entry.metadata.size : 0;
      bytes += fileSize;
    }
  }

  if (subfolders.length > 0) {
    const nested = await Promise.all(
      subfolders.map((sub) => listBucketRecursive(bucket, sub, depth + 1))
    );
    for (const item of nested) {
      files += item.files;
      bytes += item.bytes;
    }
  }

  return { files, bytes };
};

export const getSupabaseUsage = async (): Promise<SupabaseUsageSummary> => {
  // Attempt optional exact Postgres + Storage RPC if defined in Supabase
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc('get_supabase_usage');
    if (!rpcError && rpcData && typeof rpcData === 'object') {
      const parsed = rpcData as Partial<{
        db_bytes: number;
        storage_bytes: number;
        total_rows: number;
        total_files: number;
        tables: TableUsage[];
        buckets: BucketUsage[];
      }>;
      if (typeof parsed.db_bytes === 'number' && typeof parsed.storage_bytes === 'number') {
        return {
          dbBytes: parsed.db_bytes,
          dbLimitBytes: SUPABASE_FREE_DB_LIMIT_BYTES,
          totalRows: parsed.total_rows ?? 0,
          tables: Array.isArray(parsed.tables) ? parsed.tables : [],
          storageBytes: parsed.storage_bytes,
          storageLimitBytes: SUPABASE_FREE_STORAGE_LIMIT_BYTES,
          totalFiles: parsed.total_files ?? 0,
          buckets: Array.isArray(parsed.buckets) ? parsed.buckets : [],
          source: 'rpc',
          measuredAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fallback to client-side table + bucket scan
  }

  // 1. Measure table payload size & row counts across all portfolio tables
  const tableResults = await Promise.all(
    PORTFOLIO_TABLES.map(async (table): Promise<TableUsage> => {
      try {
        const { data, count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact' });
        const rowsList: unknown[] | null = Array.isArray(data) ? data : null;
        if (error || !rowsList) {
          return { table, rows: 0, bytes: 0 };
        }
        return {
          table,
          rows: typeof count === 'number' ? count : rowsList.length,
          bytes: utf8ByteLength(rowsList),
        };
      } catch {
        return { table, rows: 0, bytes: 0 };
      }
    })
  );

  tableResults.sort((a, b) => b.bytes - a.bytes);
  const dbBytes = tableResults.reduce((sum, t) => sum + t.bytes, 0);
  const totalRows = tableResults.reduce((sum, t) => sum + t.rows, 0);

  // 2. Discover buckets & measure Storage object metadata sizes recursively
  const bucketNames = new Set<string>(KNOWN_STORAGE_BUCKETS);
  try {
    const { data: listedBuckets } = await supabase.storage.listBuckets();
    if (Array.isArray(listedBuckets)) {
      for (const b of listedBuckets) {
        if (b?.name) bucketNames.add(b.name);
      }
    }
  } catch {
    // Non-service-role clients may not list buckets; known buckets still scan cleanly
  }

  const bucketResults = await Promise.all(
    Array.from(bucketNames).map(async (bucket): Promise<BucketUsage> => {
      const { files, bytes } = await listBucketRecursive(bucket);
      return { bucket, files, bytes };
    })
  );

  bucketResults.sort((a, b) => b.bytes - a.bytes);
  const storageBytes = bucketResults.reduce((sum, b) => sum + b.bytes, 0);
  const totalFiles = bucketResults.reduce((sum, b) => sum + b.files, 0);

  return {
    dbBytes,
    dbLimitBytes: SUPABASE_FREE_DB_LIMIT_BYTES,
    totalRows,
    tables: tableResults,
    storageBytes,
    storageLimitBytes: SUPABASE_FREE_STORAGE_LIMIT_BYTES,
    totalFiles,
    buckets: bucketResults,
    source: 'client',
    measuredAt: new Date().toISOString(),
  };
};


