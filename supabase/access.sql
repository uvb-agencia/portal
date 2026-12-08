-- UVB · client access codes (email + code login, no email sending needed)
create extension if not exists pgcrypto with schema extensions;

-- Admin creates or resets a client's login: the code becomes their password.
create or replace function public.admin_set_access(p_email text, p_code text) returns void
language plpgsql security definer set search_path = public, auth, extensions as $$
declare e text := lower(trim(p_email)); uid uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if e is null or e = '' or length(p_code) < 6 then raise exception 'bad input'; end if;
  if not exists (select 1 from public.clients where email = e) then raise exception 'not a client'; end if;
  select id into uid from auth.users where email = e limit 1;
  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
      extensions.crypt(p_code, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  else
    update auth.users set encrypted_password = extensions.crypt(p_code, extensions.gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = uid;
  end if;
end $$;
revoke all on function public.admin_set_access(text, text) from public, anon;
grant execute on function public.admin_set_access(text, text) to authenticated;

-- Which client emails already have a login (for the admin panel).
create or replace function public.admin_access_list() returns table(email text, created_at timestamptz, last_sign_in_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select u.email::text, u.created_at, u.last_sign_in_at from auth.users u
  where public.is_admin() and u.email in (select c.email from public.clients c where c.email is not null)
$$;
revoke all on function public.admin_access_list() from public, anon;
grant execute on function public.admin_access_list() to authenticated;

-- The admin account (logs in with a link sent to the company email).
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'uniquevibrationalblueprint@gmail.com', '', now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
where not exists (select 1 from auth.users where email = 'uniquevibrationalblueprint@gmail.com');
insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), 'email', now(), now(), now()
from auth.users u where u.email = 'uniquevibrationalblueprint@gmail.com'
  and not exists (select 1 from auth.identities i where i.user_id = u.id);
update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where email = 'uniquevibrationalblueprint@gmail.com';
