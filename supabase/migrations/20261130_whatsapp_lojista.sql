-- WhatsApp do usuário (obrigatório para dono de loja na interface). 30/11/2026.
-- Admin passa a ver esse número em owner_phone; o admin recebe push quando o lojista informa.
alter table public.profiles add column if not exists whatsapp text
  check (whatsapp is null or whatsapp ~ '^[0-9]{10,13}$');
grant update (whatsapp) on public.profiles to authenticated;
-- admin_stores: owner_phone = coalesce(profiles.whatsapp, auth.users.phone)  (ver versão aplicada no banco)
-- trg_notificar_whatsapp: after update of whatsapp on profiles → notificar_admin('📱 WhatsApp de lojista', ...)
