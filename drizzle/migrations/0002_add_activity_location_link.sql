ALTER TABLE public.activities
  ADD COLUMN location_url text NOT NULL DEFAULT '';

COMMENT ON COLUMN public.activities.location_url IS 'Link correto do local; quando vazio, o aplicativo usa a busca pelo nome ou endereço.';