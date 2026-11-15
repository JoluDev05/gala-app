-- Hora de la primera toma del medicamento, para calcular los recordatorios (aplicada).
alter table medicamentos add column primera_toma time;
