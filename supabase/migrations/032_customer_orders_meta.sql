-- Datos de Meta para API de Conversiones y evento Purchase.
alter table public.customer_orders
  add column if not exists customer_phone text,
  add column if not exists meta_event_id text,
  add column if not exists meta_fbp text,
  add column if not exists meta_fbc text,
  add column if not exists meta_client_ip text,
  add column if not exists meta_user_agent text,
  add column if not exists meta_event_source_url text,
  add column if not exists meta_purchase_sent_at timestamptz;

comment on column public.customer_orders.customer_phone is
  'Teléfono del cliente, cargado en el admin para el evento Purchase';
comment on column public.customer_orders.meta_event_id is
  'event_id de InitiateCheckout; coincide con el código público del pedido';
comment on column public.customer_orders.meta_purchase_sent_at is
  'Momento en que se envió Purchase a Meta. Evita reenvíos si se marca de nuevo';

notify pgrst, 'reload schema';
