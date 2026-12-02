ALTER TABLE public.trips ADD COLUMN title text NOT NULL DEFAULT '', ADD COLUMN destination text NOT NULL DEFAULT '', ADD COLUMN travelers jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN budgets jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.activities ADD COLUMN estimated_cost numeric NOT NULL DEFAULT 0;
ALTER TABLE public.expenses ADD COLUMN notes text NOT NULL DEFAULT '';
ALTER TABLE public.packing_items ADD COLUMN responsible text NOT NULL DEFAULT '', ADD COLUMN deadline text NOT NULL DEFAULT '', ADD COLUMN notes text NOT NULL DEFAULT '';