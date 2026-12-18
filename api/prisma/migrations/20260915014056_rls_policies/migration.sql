-- Políticas de RLS. Escritas à mão porque o Prisma não as versiona.
-- Ficam em prisma/migrations para sobreviver a `migrate reset`.

-- Usuário da requisição: o backend faz set_config('app.current_user_id', id, TRUE) por transação.
-- TRUE limita o valor à transação; sem isso, a conexão devolvida ao pool carregaria o usuário anterior.
-- O `true` em current_setting evita erro quando a variável não existe.

CREATE OR REPLACE FUNCTION public.current_user_id() RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT nullif(current_setting('app.current_user_id', true), '')::uuid
$$;


ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
-- FORCE faz o dono da tabela obedecer RLS. Atenção: um role com BYPASSRLS ignora RLS mesmo com FORCE.
ALTER TABLE "profiles" FORCE ROW LEVEL SECURITY;

CREATE POLICY "perfil visivel" ON "profiles"
  FOR SELECT USING (is_public OR id = public.current_user_id());

CREATE POLICY "cria o proprio perfil" ON "profiles"
  FOR INSERT WITH CHECK (id = public.current_user_id());

CREATE POLICY "edita o proprio perfil" ON "profiles"
  FOR UPDATE USING (id = public.current_user_id())
  WITH CHECK (id = public.current_user_id());

CREATE POLICY "apaga o proprio perfil" ON "profiles"
  FOR DELETE USING (id = public.current_user_id());


ALTER TABLE "collection_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "collection_items" FORCE ROW LEVEL SECURITY;

-- Coleção: a sua sempre; a dos outros só se o perfil for público. A mesma rota serve dono e visitante.
CREATE POLICY "colecao visivel" ON "collection_items"
  FOR SELECT USING (
    owner_id = public.current_user_id()
    OR EXISTS (
      SELECT 1 FROM "profiles" p
      WHERE p.id = "collection_items".owner_id AND p.is_public
    )
  );

CREATE POLICY "gerencia a propria colecao" ON "collection_items"
  FOR ALL USING (owner_id = public.current_user_id())
  WITH CHECK (owner_id = public.current_user_id());

-- Catálogo: leitura livre; escrita exige usuário na transação (não há papel "authenticated" como no Supabase).

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'artists', 'albums', 'styles', 'series',
    'album_artists', 'album_styles', 'series_albums'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);

    EXECUTE format(
      'CREATE POLICY "catalogo legivel" ON %I FOR SELECT USING (true)', t);
    EXECUTE format(
      'CREATE POLICY "catalogo editavel por autenticado" ON %I
         FOR INSERT WITH CHECK (public.current_user_id() IS NOT NULL)', t);
  END LOOP;
END $$;

-- users fica fora do RLS: o cadastro insere antes de existir sessão. Só o módulo de autenticação a toca.