-- Curated planning import: stable IDs preserve existing edits on repeat execution.

BEGIN;

DELETE FROM public.expenses WHERE trip_id = 'arraial' AND id = 'dinner-budget';

DELETE FROM public.activities WHERE trip_id = 'arraial' AND id IN ('arrival','beach','dinner');

DELETE FROM public.packing_items WHERE trip_id = 'arraial' AND id IN ('p1','p2','p3','p4','p5','p6','p7','p8');

UPDATE public.trips SET start_date = '2026-12-17', end_date = '2026-12-22', title = 'Viagem Arraial d''Ajuda', destination = 'Arraial d''Ajuda, BA', travelers = '["Philipe", "Núbia"]'::jsonb, budgets = '{"Transporte": 2965, "Hospedagem": 1308.75, "Alimentação": 2000, "Passeios": 1000, "Compras": 250, "Outros": 100}'::jsonb, revision = revision + 1 WHERE id = 'arraial' AND (start_date IS DISTINCT FROM '2026-12-17' OR end_date IS DISTINCT FROM '2026-12-22' OR title IS DISTINCT FROM 'Viagem Arraial d''Ajuda' OR destination IS DISTINCT FROM 'Arraial d''Ajuda, BA' OR travelers IS DISTINCT FROM '["Philipe", "Núbia"]'::jsonb OR budgets IS DISTINCT FROM '{"Transporte": 2965, "Hospedagem": 1308.75, "Alimentação": 2000, "Passeios": 1000, "Compras": 250, "Outros": 100}'::jsonb);

INSERT INTO public.activities (id, trip_id, revision, day, start_time, end_time, title, location, category, reservation_required, reservation_status, reservation_note, estimated_cost, notes, menu_url, menu, checklist, completed) VALUES
('plan-20261217-01', 'arraial', 0, '2026-12-17', '05:00', '', 'Saída', 'Cachoeiro', 'Transporte', true, 'Confirmado', '', 2965.0, 'Pegar o carro na locadora (Localiza — locação 17/12 a 23/12, R$ 1.951,00 já pagos + R$ 900,00 previstos de deslocamento/combustível)', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261217-02', 'arraial', 0, '2026-12-17', '15:30', '', 'Check-in', 'Villa Sunset', 'Hospedagem', true, 'Confirmado', '', 1308.75, 'Chegada prevista 15h. Pousada sem café da manhã (17/12 a 22/12 — R$ 1.308,75 já pagos)', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261217-03', 'arraial', 0, '2026-12-17', '19:00', '', 'Passeio pelo centro, conhecer o local', 'Centrinho', 'Passeio', false, 'Planejado', '', 0.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261217-04', 'arraial', 0, '2026-12-17', '20:00', '', 'Jantar', 'Margô Restaurantes', 'Restaurante / Alimentação', false, 'Planejado', '', 0.0, 'Ou lanche', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261218-01', 'arraial', 0, '2026-12-18', '08:00', '', 'Café da manhã', 'Santa’s Cafe', 'Restaurante / Alimentação', false, 'Planejado', '', 50.0, 'Achar o cardápio', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261218-02', 'arraial', 0, '2026-12-18', '08:30', '', 'Praia e lazer', 'Praia do Mucugê', 'Praia', false, 'Planejado', '', 0.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261218-03', 'arraial', 0, '2026-12-18', '11:30', '', 'Almoço', 'Cabana Arco Íris', 'Restaurante / Alimentação', false, 'Planejado', '', 0.0, 'Achar o cardápio', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261218-04', 'arraial', 0, '2026-12-18', '16:30', '', 'Igreja Nossa Senhora d’Ajuda', 'Centro Histórico', 'Passeio', false, 'Planejado', '', 50.0, 'Comprar lembrancinhas', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261218-05', 'arraial', 0, '2026-12-18', '19:30', '', 'Jantar', 'Santo Porco', 'Restaurante / Alimentação', true, 'Pendente', '', 0.0, 'Fazer reserva na semana', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261219-01', 'arraial', 0, '2026-12-19', '07:30', '', 'Café da manhã', 'Santa’s Cafe', 'Restaurante / Alimentação', false, 'Planejado', '', 50.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261219-02', 'arraial', 0, '2026-12-19', '08:30', '', 'Passeio de quadriciclo', 'Trancoso (Arraial Quadri Passeios)', 'Passeio', true, 'Confirmado', '', 800.0, 'Pagamento parcial realizado', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261219-03', 'arraial', 0, '2026-12-19', '11:30', '', 'Almoço', 'Cabana Itaoca', 'Restaurante / Alimentação', true, 'Confirmado', '', 200.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261219-04', 'arraial', 0, '2026-12-19', '19:00', '', 'Jantar', 'Osteria Mamma Mia Pasta & Vino', 'Restaurante / Alimentação', false, 'Planejado', '', 0.0, 'Achar o cardápio', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261220-01', 'arraial', 0, '2026-12-20', '08:00', '', 'Café da manhã', 'Santa’s Cafe', 'Restaurante / Alimentação', false, 'Planejado', '', 50.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261220-02', 'arraial', 0, '2026-12-20', '08:30', '', 'Dia de praia', 'Praia da Pitinga', 'Praia', false, 'Planejado', '', 0.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261220-03', 'arraial', 0, '2026-12-20', '11:00', '', 'Almoço', 'Barraca do Faria', 'Restaurante / Alimentação', false, 'Planejado', '', 0.0, 'Achar o cardápio', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261220-04', 'arraial', 0, '2026-12-20', '15:00', '', 'Livre', 'Descanso / Praia', 'Passeio', false, 'Planejado', '', 0.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261220-05', 'arraial', 0, '2026-12-20', '19:30', '', 'Jantar', 'Restaurante Parrilla Las Flores', 'Restaurante / Alimentação', false, 'Planejado', '', 0.0, 'Achar o cardápio', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261221-01', 'arraial', 0, '2026-12-21', '07:30', '', 'Café da manhã', 'Santa’s Cafe', 'Restaurante / Alimentação', false, 'Planejado', '', 50.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261221-02', 'arraial', 0, '2026-12-21', '08:30', '', 'Beach club e praia', 'La Plage - Araçaipe', 'Restaurante / Alimentação', true, 'Confirmado', 'Reserva #63', 350.0, 'Confirmar cabana / Almoçar no local. Paga por consumação mínima — R$ 300,00 + R$ 15,00 do local (R$ 315,00 a pagar no local)', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261221-03', 'arraial', 0, '2026-12-21', '19:30', '', 'Jantar', 'Le Fantastique Monde de Benjamin', 'Restaurante / Alimentação', true, 'Confirmado', '', 0.0, 'Aniversário casamento (reserva confirmada)', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261222-01', 'arraial', 0, '2026-12-22', '07:00', '', 'Café da manhã', 'Santa’s Cafe', 'Restaurante / Alimentação', false, 'Planejado', '', 50.0, '', '', '[]'::jsonb, '[]'::jsonb, false),
('plan-20261222-02', 'arraial', 0, '2026-12-22', '09:00', '', 'Retorno para Cachoeiro', 'Arraial d’Ajuda', 'Transporte', true, 'Confirmado', '', 0.0, 'Check-out às 8h', '', '[]'::jsonb, '[]'::jsonb, false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.expenses (id, trip_id, revision, activity_id, description, category, day, planned, actual, paid, notes) VALUES
('plan-exp-fuel', 'arraial', 0, 'plan-20261217-01', 'Combustível e deslocamento', 'Transporte', '2026-12-17', 1014, 0, false, 'Valor financeiro pendente: R$ 1.014,00. A observação original do roteiro citava R$ 900,00.'),
('plan-exp-20261217-01', 'arraial', 0, 'plan-20261217-01', 'Locação do carro — Localiza (17/12 a 23/12)', 'Transporte', '2026-12-17', 1951, 1951, true, 'Locação já paga. Retirada na saída da viagem.'),
('plan-exp-20261217-02', 'arraial', 0, 'plan-20261217-02', 'Hospedagem — Villa Sunset (17/12 a 22/12)', 'Hospedagem', '2026-12-17', 1308.75, 1308.75, true, 'Chegada prevista 15h. Pousada sem café da manhã (17/12 a 22/12 — R$ 1.308,75 já pagos)'),
('plan-exp-20261217-03', 'arraial', 0, 'plan-20261217-03', 'Passeio pelo centro, conhecer o local — Centrinho', 'Passeios', '2026-12-17', 0.0, 0, false, ''),
('plan-exp-20261217-04', 'arraial', 0, 'plan-20261217-04', 'Jantar — Margô Restaurantes', 'Alimentação', '2026-12-17', 0.0, 0, false, 'Ou lanche'),
('plan-exp-20261218-01', 'arraial', 0, 'plan-20261218-01', 'Café da manhã — Santa’s Cafe', 'Alimentação', '2026-12-18', 50.0, 0, false, 'Achar o cardápio'),
('plan-exp-20261218-02', 'arraial', 0, 'plan-20261218-02', 'Praia e lazer — Praia do Mucugê', 'Passeios', '2026-12-18', 0.0, 0, false, ''),
('plan-exp-20261218-03', 'arraial', 0, 'plan-20261218-03', 'Almoço — Cabana Arco Íris', 'Alimentação', '2026-12-18', 0.0, 0, false, 'Achar o cardápio'),
('plan-exp-20261218-04', 'arraial', 0, 'plan-20261218-04', 'Igreja Nossa Senhora d’Ajuda — Centro Histórico', 'Passeios', '2026-12-18', 50.0, 0, false, 'Comprar lembrancinhas'),
('plan-exp-20261218-05', 'arraial', 0, 'plan-20261218-05', 'Jantar — Santo Porco', 'Alimentação', '2026-12-18', 0.0, 0, false, 'Fazer reserva na semana'),
('plan-exp-20261219-01', 'arraial', 0, 'plan-20261219-01', 'Café da manhã — Santa’s Cafe', 'Alimentação', '2026-12-19', 50.0, 0, false, ''),
('plan-exp-20261219-02', 'arraial', 0, 'plan-20261219-02', 'Passeio de quadriciclo — Trancoso (Arraial Quadri Passeios)', 'Passeios', '2026-12-19', 800.0, 0, false, 'Pagamento parcial realizado'),
('plan-exp-20261219-03', 'arraial', 0, 'plan-20261219-03', 'Almoço — Cabana Itaoca', 'Alimentação', '2026-12-19', 200.0, 0, false, ''),
('plan-exp-20261219-04', 'arraial', 0, 'plan-20261219-04', 'Jantar — Osteria Mamma Mia Pasta & Vino', 'Alimentação', '2026-12-19', 0.0, 0, false, 'Achar o cardápio'),
('plan-exp-20261220-01', 'arraial', 0, 'plan-20261220-01', 'Café da manhã — Santa’s Cafe', 'Alimentação', '2026-12-20', 50.0, 0, false, ''),
('plan-exp-20261220-02', 'arraial', 0, 'plan-20261220-02', 'Dia de praia — Praia da Pitinga', 'Passeios', '2026-12-20', 0.0, 0, false, ''),
('plan-exp-20261220-03', 'arraial', 0, 'plan-20261220-03', 'Almoço — Barraca do Faria', 'Alimentação', '2026-12-20', 0.0, 0, false, 'Achar o cardápio'),
('plan-exp-20261220-04', 'arraial', 0, 'plan-20261220-04', 'Livre — Descanso / Praia', 'Passeios', '2026-12-20', 0.0, 0, false, ''),
('plan-exp-20261220-05', 'arraial', 0, 'plan-20261220-05', 'Jantar — Restaurante Parrilla Las Flores', 'Alimentação', '2026-12-20', 0.0, 0, false, 'Achar o cardápio'),
('plan-exp-20261221-01', 'arraial', 0, 'plan-20261221-01', 'Café da manhã — Santa’s Cafe', 'Alimentação', '2026-12-21', 50.0, 0, false, ''),
('plan-exp-20261221-02', 'arraial', 0, 'plan-20261221-02', 'Beach club e praia — La Plage - Araçaipe', 'Alimentação', '2026-12-21', 350, 0, false, 'Orçamento confirmado: R$ 350,00. Reserva #63. Documento informa R$ 315,00 a pagar no local (R$ 300,00 de consumação + R$ 15,00). Confirmar cabana; almoço no local.'),
('plan-exp-20261221-03', 'arraial', 0, 'plan-20261221-03', 'Jantar — Le Fantastique Monde de Benjamin', 'Alimentação', '2026-12-21', 0.0, 0, false, 'Aniversário casamento (reserva confirmada)'),
('plan-exp-20261222-01', 'arraial', 0, 'plan-20261222-01', 'Café da manhã — Santa’s Cafe', 'Alimentação', '2026-12-22', 50.0, 0, false, ''),
('plan-exp-20261222-02', 'arraial', 0, 'plan-20261222-02', 'Retorno para Cachoeiro — Arraial d’Ajuda', 'Transporte', '2026-12-22', 0.0, 0, false, 'Check-out às 8h')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.packing_items (id, trip_id, revision, title, category, checked, responsible, deadline, notes) VALUES
('plan-check-01', 'arraial', 0, 'Documento de identidade / passaporte válido', 'Documentos', true, 'Núbia', '2026-12-05', ''),
('plan-check-02', 'arraial', 0, 'Visto ou autorização de entrada', 'Documentos', true, 'Philipe', '2026-12-12', ''),
('plan-check-03', 'arraial', 0, 'Seguro viagem contratado', 'Documentos', true, 'Philipe', '2026-12-12', ''),
('plan-check-04', 'arraial', 0, 'Passagens e vouchers impressos ou salvos offline', 'Documentos', false, 'Núbia', '2026-12-12', ''),
('plan-check-05', 'arraial', 0, 'Reservas de hospedagem confirmadas', 'Reservas', true, 'Philipe', '2026-12-12', ''),
('plan-check-06', 'arraial', 0, 'Transfer / aluguel de carro', 'Reservas', true, 'Philipe', '2026-12-12', ''),
('plan-check-07', 'arraial', 0, 'Ingressos e passeios reservados', 'Reservas', false, 'Núbia', '2026-12-05', ''),
('plan-check-08', 'arraial', 0, 'Câmbio / cartão internacional habilitado', 'Finanças', false, '', '', ''),
('plan-check-09', 'arraial', 0, 'Aviso ao banco sobre a viagem', 'Finanças', false, '', '', ''),
('plan-check-10', 'arraial', 0, 'Vacinas e medicamentos', 'Saúde', false, 'Núbia', '2026-12-12', ''),
('plan-check-11', 'arraial', 0, 'Plano de celular / chip internacional', 'Tecnologia', false, '', '', ''),
('plan-check-12', 'arraial', 0, 'Carregadores e adaptador de tomada', 'Bagagem', false, 'Núbia', '2026-12-16', ''),
('plan-check-13', 'arraial', 0, 'Roupas conforme o clima', 'Bagagem', false, 'Núbia', '2026-12-12', ''),
('plan-check-14', 'arraial', 0, 'Check-in online realizado', 'Dia da viagem', false, 'Philipe', '2026-12-17', ''),
('plan-check-15', 'arraial', 0, 'Confirmar reserva da Villa Sunset', 'Dia da viagem', false, 'Philipe', '2026-12-10', ''),
('plan-check-16', 'arraial', 0, 'Reservar Santo Porco', 'Dia da viagem', false, 'Núbia', '2026-12-14', ''),
('plan-check-17', 'arraial', 0, 'Reservar quadriciclo', 'Dia da viagem', false, 'Núbia', '2026-12-05', ''),
('plan-check-18', 'arraial', 0, 'Confirmar percurso/duração/preço do quadriciclo', 'Dia da viagem', true, 'Núbia', '2026-12-05', ''),
('plan-check-19', 'arraial', 0, 'Escolher barraca na Praia da Pitinga', 'Dia da viagem', true, 'Núbia', '2026-12-02', ''),
('plan-check-20', 'arraial', 0, 'Reservar cabana na La Plage', 'Dia da viagem', true, 'Núbia', '2026-12-02', ''),
('plan-check-21', 'arraial', 0, 'Reservar Le Fantastique', 'Dia da viagem', true, 'Núbia', '2026-12-02', ''),
('plan-check-22', 'arraial', 0, 'Confirmar horários dos cafés da manhã', 'Dia da viagem', false, 'Núbia', '', ''),
('plan-check-23', 'arraial', 0, 'Conferir previsão do tempo e tábua de marés', 'Dia da viagem', false, 'Núbia', '', ''),
('plan-check-24', 'arraial', 0, 'Comprar lanches e água para a estrada', 'Dia da viagem', false, 'Núbia', '', ''),
('plan-check-25', 'arraial', 0, 'Comprar itens para o café da manhã de 22/12', 'Dia da viagem', false, 'Núbia', '', '')
ON CONFLICT (id) DO NOTHING;

COMMIT;
