# Planejamento da viagem

`trip-planning.json` é a referência do planejamento enviado, sem código de acesso. O código permanece no armazenamento seguro.

`import-trip-planning.sql` é uma importação de dados, não uma migração. Ela deve ser executada apenas por uma ação administrativa autorizada, nunca ao carregar a página.

- Remove exclusivamente os identificadores dos exemplos iniciais.
- Usa identificadores estáveis e `ON CONFLICT (id) DO NOTHING` para não duplicar registros nem sobrescrever alterações posteriores nas atividades, gastos e checklist.
- Atualiza os dados gerais e os orçamentos da viagem somente se diferirem dos valores da referência.
- Mantém o estado de viagem em andamento.
- Os valores de custo estimado da atividade não são somados novamente aos lançamentos financeiros.
- A locação e o combustível são lançamentos distintos para separar o pagamento confirmado do valor pendente.
- O pagamento parcial do quadriciclo fica nas observações, pois seu valor não foi informado.