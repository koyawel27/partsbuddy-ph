-- Add daily time-series data to Shop Owner analytics.
--
-- Existing aggregate metrics remain unchanged.
-- The new performance_series field powers the responsive desktop dashboard chart.

create or replace function public.get_shop_analytics(
  p_shop_id uuid,
  p_period text default '7d'
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  period_start timestamptz;
  prev_start timestamptz;
  period_days integer;
  result json;
begin
  if auth.uid() is null or not public.current_user_is_active() then
    raise exception 'Unauthorized'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.shops
    where id = p_shop_id
      and owner_id = auth.uid()
  ) then
    raise exception 'Unauthorized'
      using errcode = '42501';
  end if;

  period_days := case p_period
    when '30d' then 30
    when '90d' then 90
    else 7
  end;

  period_start := date_trunc('day', now()) - ((period_days - 1) * interval '1 day');
  prev_start := period_start - (period_days * interval '1 day');

  select json_build_object(
    'total_views',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'shop_view'
          and created_at >= period_start
      ),

    'total_views_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'shop_view'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'part_views',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'part_view'
          and created_at >= period_start
      ),

    'part_views_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'part_view'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'search_appearances',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'search_appearance'
          and created_at >= period_start
      ),

    'search_appearances_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'search_appearance'
          and created_at >= prev_start
          and created_at < period_start
      ),

    'direction_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'direction_click'
          and created_at >= period_start
      ),

    'call_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'call_click'
          and created_at >= period_start
      ),

    'viber_clicks',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'viber_click'
          and created_at >= period_start
      ),

    'favorites_added',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type = 'favorite_added'
          and created_at >= period_start
      ),

    'actions_prev',
      (
        select count(*)
        from public.analytics_events
        where shop_id = p_shop_id
          and event_type in ('direction_click', 'call_click', 'viber_click')
          and created_at >= prev_start
          and created_at < period_start
      ),

    'top_parts',
      (
        select coalesce(json_agg(row_to_json(t)), '[]'::json)
        from (
          select
            p.id,
            p.name,
            p.photo_urls,
            count(*)::int as views
          from public.analytics_events ae
          join public.parts p on ae.part_id = p.id
          where ae.shop_id = p_shop_id
            and ae.event_type = 'part_view'
            and ae.created_at >= period_start
          group by p.id, p.name, p.photo_urls
          order by views desc
          limit 5
        ) t
      ),

    'performance_series',
      (
        select coalesce(json_agg(row_to_json(series_row) order by series_row.day), '[]'::json)
        from (
          select
            d.day::date as day,
            count(*) filter (where ae.event_type = 'shop_view')::int as shop_views,
            count(*) filter (where ae.event_type = 'part_view')::int as part_views,
            count(*) filter (where ae.event_type = 'search_appearance')::int as search_impressions
          from generate_series(
            date_trunc('day', period_start),
            date_trunc('day', now()),
            interval '1 day'
          ) as d(day)
          left join public.analytics_events ae
            on ae.shop_id = p_shop_id
           and ae.created_at >= d.day
           and ae.created_at < d.day + interval '1 day'
           and ae.event_type in ('shop_view', 'part_view', 'search_appearance')
          group by d.day
        ) series_row
      ),

    'period_start', period_start,
    'period_end', now()
  )
  into result;

  return result;
end;
$$;

revoke all on function public.get_shop_analytics(uuid, text)
  from public, anon;

grant execute on function public.get_shop_analytics(uuid, text)
  to authenticated;