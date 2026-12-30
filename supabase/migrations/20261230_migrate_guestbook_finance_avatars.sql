-- ============================================================================
-- Migrate Existing Guestbook Avatar Tags to Finance 3D Mascot Avatar IDs
-- Valid visitor IDs: cielo, momo, bubu, coco, kero, minty
-- Exclusive owner ID: rakha (3D Royal Mascot with Golden Crown)
-- ============================================================================

UPDATE public.guestbook
SET name = CASE
  -- 1. Rows with explicit "::avatar:<old_id>" tag
  WHEN POSITION('::avatar:' IN name) > 0 THEN
    TRIM(SPLIT_PART(name, '::avatar:', 1)) || '::avatar:' ||
    CASE LOWER(TRIM(SPLIT_PART(name, '::avatar:', 2)))
      WHEN 'cielo' THEN 'cielo'
      WHEN 'momo' THEN 'momo'
      WHEN 'bubu' THEN 'bubu'
      WHEN 'coco' THEN 'coco'
      WHEN 'kero' THEN 'kero'
      WHEN 'minty' THEN 'minty'
      WHEN 'rakha' THEN 'rakha'
      WHEN 'avatar-rakha' THEN 'rakha'
      WHEN 'avatar-1' THEN 'cielo'
      WHEN 'avatar-2' THEN 'kero'
      WHEN 'avatar-3' THEN 'coco'
      WHEN 'avatar-4' THEN 'bubu'
      WHEN 'avatar-5' THEN 'momo'
      WHEN 'avatar-6' THEN 'bubu'
      WHEN 'avatar-7' THEN 'minty'
      WHEN 'avatar-8' THEN 'cielo'
      WHEN 'boy' THEN 'cielo'
      WHEN 'panda' THEN 'cielo'
      WHEN 'girl' THEN 'momo'
      WHEN 'sasa' THEN 'momo'
      WHEN 'robot' THEN 'momo'
      WHEN 'bunny' THEN 'bubu'
      WHEN 'cat' THEN 'coco'
      WHEN 'shiba' THEN 'coco'
      WHEN 'frog' THEN 'kero'
      ELSE (ARRAY['cielo', 'momo', 'bubu', 'coco', 'kero', 'minty'])[
        1 + MOD(ABS(HASHTEXT(COALESCE(id::text, name))), 6)
      ]
    END

  -- 2. Legacy untagged rows without "::avatar:"
  ELSE
    TRIM(name) || '::avatar:' ||
    (ARRAY['cielo', 'momo', 'bubu', 'coco', 'kero', 'minty'])[
      1 + MOD(ABS(HASHTEXT(COALESCE(id::text, name))), 6)
    ]
END
WHERE
  POSITION('::avatar:' IN name) = 0
  OR LOWER(TRIM(SPLIT_PART(name, '::avatar:', 2))) NOT IN (
    'cielo', 'momo', 'bubu', 'coco', 'kero', 'minty', 'rakha'
  );
