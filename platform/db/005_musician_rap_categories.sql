-- Музыкант: заменить "Джаз" на "Emo rap", добавить "Рэп" и "Cloud rap".

begin;

-- Таблица public_profiles использует force RLS: миграция должна идти от имени админа.
select set_config('app.user_role', 'admin', true);

update profile_categories pc
set slug = 'emo-rap', name = 'Emo rap', sort_order = 6
from profile_types pt
where pc.type_id = pt.id
  and pt.slug = 'musician'
  and pc.slug = 'jazz'
  and not exists (
    select 1 from profile_categories x where x.type_id = pt.id and x.slug = 'emo-rap'
  );

update public_profiles p
set category_id = emo.id
from profile_categories jazz
join profile_types pt on pt.id = jazz.type_id and pt.slug = 'musician'
join profile_categories emo on emo.type_id = pt.id and emo.slug = 'emo-rap'
where p.category_id = jazz.id and jazz.slug = 'jazz';

delete from profile_categories pc
using profile_types pt
where pc.type_id = pt.id
  and pt.slug = 'musician'
  and pc.slug = 'jazz'
  and exists (
    select 1 from profile_categories x where x.type_id = pt.id and x.slug = 'emo-rap'
  );

insert into profile_categories (type_id, slug, name, sort_order)
select pt.id, v.slug, v.name, v.sort_order
from profile_types pt
join (
  values
    ('emo-rap', 'Emo rap', 6),
    ('rap', 'Рэп', 7),
    ('cloud-rap', 'Cloud rap', 8)
) as v(slug, name, sort_order) on true
where pt.slug = 'musician'
on conflict (type_id, slug) do update
  set name = excluded.name,
      sort_order = excluded.sort_order;

commit;
