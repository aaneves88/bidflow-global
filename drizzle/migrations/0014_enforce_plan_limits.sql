-- Limite do plano vigente da conta (null = ilimitado). Espelha useSubscription.
CREATE OR REPLACE FUNCTION public.plan_limit_for(_user_id uuid, _kind text)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit integer;
BEGIN
  IF public.has_role(_user_id, 'admin'::app_role) THEN
    RETURN NULL;
  END IF;

  -- Assinatura mais recente; só vale se for paga e estiver vigente.
  SELECT CASE WHEN _kind = 'proposals' THEN p.max_proposals ELSE p.max_clients END
    INTO v_limit
  FROM (
    SELECT up.plan_id, up.status, up.expires_at
    FROM public.user_plans up
    WHERE up.user_id = _user_id
      AND up.status IN ('active', 'past_due', 'cancelled')
    ORDER BY up.starts_at DESC
    LIMIT 1
  ) cur
  JOIN public.plans p ON p.id = cur.plan_id
  WHERE p.price > 0
    AND (
      (cur.status = 'active' AND (cur.expires_at IS NULL OR cur.expires_at >= now()))
      OR (cur.status = 'past_due' AND p.interval = 'year'
          AND cur.expires_at IS NOT NULL AND cur.expires_at >= now())
    );
  IF FOUND THEN
    RETURN NULLIF(v_limit, -1);
  END IF;

  -- Sem assinatura paga vigente: plano gratuito.
  SELECT CASE WHEN _kind = 'proposals' THEN p.max_proposals ELSE p.max_clients END
    INTO v_limit
  FROM public.plans p
  WHERE p.price = 0 AND p.is_active
  ORDER BY p.created_at
  LIMIT 1;
  IF FOUND THEN
    RETURN NULLIF(v_limit, -1);
  END IF;

  RETURN CASE WHEN _kind = 'proposals' THEN 1 ELSE 5 END;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_plan_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_kind text := TG_ARGV[0];
  v_limit integer;
  v_used integer;
BEGIN
  v_limit := public.plan_limit_for(NEW.user_id, v_kind);
  IF v_limit IS NULL THEN
    RETURN NEW;
  END IF;

  -- Evita que duas criações simultâneas passem juntas pelo limite.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_kind || ':' || NEW.user_id::text, 0));

  IF v_kind = 'proposals' THEN
    SELECT count(*) INTO v_used FROM public.proposals WHERE user_id = NEW.user_id;
  ELSE
    SELECT count(*) INTO v_used FROM public.clients WHERE user_id = NEW.user_id;
  END IF;

  IF v_used >= v_limit THEN
    RAISE EXCEPTION 'plan_limit_reached:%', v_kind
      USING ERRCODE = 'P0001', HINT = 'Upgrade the plan to create more.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.plan_limit_for(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_plan_limit() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.plan_limit_for(uuid, text) TO service_role;

DROP TRIGGER IF EXISTS enforce_proposal_plan_limit ON public.proposals;
CREATE TRIGGER enforce_proposal_plan_limit
  BEFORE INSERT ON public.proposals
  FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('proposals');

DROP TRIGGER IF EXISTS enforce_client_plan_limit ON public.clients;
CREATE TRIGGER enforce_client_plan_limit
  BEFORE INSERT ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('clients');