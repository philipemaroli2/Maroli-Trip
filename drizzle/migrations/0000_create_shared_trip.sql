CREATE TABLE public.trips (id text PRIMARY KEY, start_date text NOT NULL, end_date text NOT NULL, started boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 0);
GRANT ALL ON public.trips TO service_role;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.activities (id text PRIMARY KEY, trip_id text NOT NULL REFERENCES public.trips(id), day text NOT NULL, title text NOT NULL, category text NOT NULL, start_time text NOT NULL DEFAULT '', end_time text NOT NULL DEFAULT '', location text NOT NULL DEFAULT '', reservation_required boolean NOT NULL DEFAULT false, reservation_status text NOT NULL DEFAULT 'Não precisa', reservation_note text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '', menu_url text NOT NULL DEFAULT '', menu jsonb NOT NULL DEFAULT '[]', checklist jsonb NOT NULL DEFAULT '[]', completed boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 0);
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE INDEX activities_trip_day ON public.activities(trip_id, day, start_time);
CREATE TABLE public.expenses (id text PRIMARY KEY, trip_id text NOT NULL REFERENCES public.trips(id), activity_id text REFERENCES public.activities(id) ON DELETE SET NULL, description text NOT NULL, category text NOT NULL, day text NOT NULL DEFAULT '', planned numeric NOT NULL DEFAULT 0, actual numeric NOT NULL DEFAULT 0, paid boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 0);
GRANT ALL ON public.expenses TO service_role;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE INDEX expenses_trip ON public.expenses(trip_id);
CREATE INDEX expenses_activity ON public.expenses(activity_id);
CREATE TABLE public.packing_items (id text PRIMARY KEY, trip_id text NOT NULL REFERENCES public.trips(id), title text NOT NULL, category text NOT NULL, checked boolean NOT NULL DEFAULT false, revision integer NOT NULL DEFAULT 0);
GRANT ALL ON public.packing_items TO service_role;
ALTER TABLE public.packing_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX packing_trip ON public.packing_items(trip_id);
INSERT INTO public.trips(id,start_date,end_date) VALUES ('arraial','2026-12-17','2026-12-22') ON CONFLICT DO NOTHING;
INSERT INTO public.activities(id,trip_id,day,title,category,start_time,end_time,location,notes,checklist) VALUES
('arrival','arraial','2026-12-17','Chegada ao Villa Sunset','Hospedagem','14:00','15:00','Villa Sunset, Arraial d’Ajuda','Exemplo editável: confirmar horário de check-in com a hospedagem.','[{"id":"a1","title":"Documentos e confirmação da hospedagem","checked":false}]'),
('beach','arraial','2026-12-18','Manhã na Praia do Mucugê','Praia','09:00','12:00','Praia do Mucugê, Arraial d’Ajuda','Um dia de mar, sol e tempo para nós. Exemplo editável.','[{"id":"b1","title":"Protetor solar","checked":false},{"id":"b2","title":"Toalhas de praia","checked":false},{"id":"b3","title":"Água e dinheiro em espécie","checked":false}]') ON CONFLICT DO NOTHING;
INSERT INTO public.activities(id,trip_id,day,title,category,start_time,end_time,location,reservation_required,reservation_status,notes,menu) VALUES
('dinner','arraial','2026-12-18','Jantar de aniversário de casamento','Restaurante / Alimentação','19:30','21:30','Osteria Mamma Mia, Arraial d’Ajuda',true,'Pendente','Aniversário civil · Cardápio ilustrativo, não oficial. Confirmar preços e reserva com o restaurante.','[{"id":"m1","name":"Massa artesanal para dois","price":160,"note":"Estimativa ilustrativa · serve 2","chosen":true},{"id":"m2","name":"Taças de vinho","price":70,"note":"Estimativa ilustrativa · 2 taças","chosen":true},{"id":"m3","name":"Sobremesa da casa","price":38,"note":"Estimativa ilustrativa","chosen":false}]') ON CONFLICT DO NOTHING;
INSERT INTO public.expenses(id,trip_id,activity_id,description,category,day,planned) VALUES ('dinner-budget','arraial','dinner','Jantar de aniversário de casamento','Alimentação','2026-12-18',230) ON CONFLICT DO NOTHING;
INSERT INTO public.packing_items(id,trip_id,title,category) VALUES
('p1','arraial','Documento de identidade','Documentos'),('p2','arraial','CNH e documentos do carro','Documentos'),('p3','arraial','Confirmação da hospedagem','Documentos'),('p4','arraial','Roupas de banho','Roupas de Praia'),('p5','arraial','Chinelos e toalhas','Roupas de Praia'),('p6','arraial','Carregadores e power bank','Eletrônicos'),('p7','arraial','Protetor solar','Farmácia'),('p8','arraial','Medicamentos de uso pessoal','Farmácia') ON CONFLICT DO NOTHING;