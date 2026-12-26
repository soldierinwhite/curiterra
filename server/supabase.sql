-- SUPERSEDED: saves are to be locked on the device before they are sent, so `save jsonb` below must become a locked parcel before this is used at all.
-- The server for optional family accounts: two tables, their rules, and a way to delete the account. NOT IN USE YET, and never run: try it with two separate
-- accounts before any family relies on it. Why these choices, and what the owner does by hand: docs/ACCOUNTS.md.
-- A signed-in grown-up reaches their own family's rows and nothing else. Whoever is not signed in reaches nothing.

create table public.families (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  consent_text text not null check (char_length(consent_text) <= 40),   -- which version of the text the grown-up agreed to
  consent_at timestamptz not null default now()
);

create table public.child_saves (
  id text not null check (id ~ '^\w{2,20}$'),                           -- the player's id in the game, made at random on the device
  family_id uuid not null default auth.uid() references public.families on delete cascade,
  save jsonb not null check (octet_length(save::text) <= 600000),
  rev integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (family_id, id)                                           -- so nobody can find out which ids others have
);

alter table public.families enable row level security;
alter table public.child_saves enable row level security;

revoke all on public.families, public.child_saves from public, anon, authenticated;
grant select, delete, insert (consent_text), update (consent_text) on public.families to authenticated; -- update: agreeing to a newer text
grant select, delete, insert (id, save), update (save) on public.child_saves to authenticated;

create policy own_family on public.families for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy own_saves on public.child_saves for all to authenticated
  using ((select auth.uid()) = family_id) with check ((select auth.uid()) = family_id);

create function public.touch_consent() returns trigger language plpgsql set search_path = '' as $$
begin new.consent_at := now(); return new; end $$;
create trigger touch_consent before update on public.families for each row execute function public.touch_consent();

-- The version goes up by itself. The game updates only `where rev = the one it last saw`; if nothing changed it fetches, merges, tries again.
create function public.touch_save() returns trigger language plpgsql set search_path = '' as $$
begin new.rev := old.rev + 1; new.updated_at := now(); return new; end $$;
create trigger touch before update on public.child_saves for each row execute function public.touch_save();

create function public.limit_children() returns trigger language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.family_id::text, 0)); -- one at a time, or two at once could pass the limit
  if (select count(*) from public.child_saves where family_id = new.family_id) >= 12 then raise exception 'too many players'; end if;
  return new;
end $$;
create trigger limit_children before insert on public.child_saves for each row execute function public.limit_children();

-- Deleting the account removes the login with its e-mail address too, and through it the family and every save. The game signs out afterwards.
create function public.delete_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid()) $$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
