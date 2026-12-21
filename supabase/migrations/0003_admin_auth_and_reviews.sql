-- Allow authenticated users to read their own role row cleanly without RLS ambiguity,
-- while keeping writes strictly restricted to admins.
drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles"
  on public.user_roles for select
  using (auth.uid() = user_id or public.is_admin());
