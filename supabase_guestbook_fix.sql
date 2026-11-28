-- ========================================================
-- FIX GUESTBOOK DELETE & MANAGE POLICY FOR SUPABASE
-- Jalankan script SQL ini di Supabase Dashboard -> SQL Editor
-- ========================================================

-- 1. Pastikan RLS aktif pada tabel guestbook
ALTER TABLE public.guestbook ENABLE ROW LEVEL SECURITY;

-- 2. Hapus policy lama agar tidak terjadi duplikasi atau bentrok
DROP POLICY IF EXISTS "Allow delete on guestbook" ON public.guestbook;
DROP POLICY IF EXISTS "Allow authenticated delete on guestbook" ON public.guestbook;
DROP POLICY IF EXISTS "Allow full access for authenticated" ON public.guestbook;
DROP POLICY IF EXISTS "Allow public delete on guestbook" ON public.guestbook;

-- 3. Buat policy DELETE agar pesan guestbook bisa dihapus via Dashboard Admin
CREATE POLICY "Allow delete on guestbook" ON public.guestbook
  FOR DELETE
  USING (true);

-- 4. Pastikan policy UPDATE (untuk simpan/edit balasan admin & reaksi suka) tetap aktif
DROP POLICY IF EXISTS "Allow update on guestbook" ON public.guestbook;
CREATE POLICY "Allow update on guestbook" ON public.guestbook
  FOR UPDATE
  USING (true)
  WITH CHECK (true);
