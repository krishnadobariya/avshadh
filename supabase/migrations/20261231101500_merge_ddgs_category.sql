-- Merge duplicate 'ddgs' category into 'animal-feed-ddgs' (Animal Feed (DDGS))
UPDATE public.products p
SET category_id = target.id
FROM public.categories src, public.categories target
WHERE src.slug = 'ddgs'
  AND target.slug = 'animal-feed-ddgs'
  AND p.category_id = src.id;

DELETE FROM public.categories
WHERE slug = 'ddgs'
  AND EXISTS (SELECT 1 FROM public.categories WHERE slug = 'animal-feed-ddgs');
