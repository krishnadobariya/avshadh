-- Update existing product_images rows to dedicated single-ingredient photos
UPDATE public.product_images pi SET image_url = '/images/single-red-onion.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'dehydrated-red-onion-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-orange.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'sd-orange-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-amla.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'amla-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-mango.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'sd-mango-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-sweet-potato.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'dehydrated-sweet-potato-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-potato.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'dehydrated-potato-powder-regular' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-potato.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'dehydrated-potato-powder-grade-a-plus' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-moringa.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'moringa-powder' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-raw-banana.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'raw-banana-powder-grade-a-plus' AND pi.sort_order = 0;
UPDATE public.product_images pi SET image_url = '/images/single-rice-ddgs.jpg' FROM public.products p WHERE pi.product_id = p.id AND p.slug = 'rice-ddgs' AND pi.sort_order = 0;
