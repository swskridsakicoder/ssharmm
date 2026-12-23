-- Удаление комментария: удалять строку полностью, ответы сохранять (parent_id -> null).

begin;

alter table comments drop constraint if exists comments_parent_id_fkey;
alter table comments
  add constraint comments_parent_id_fkey
  foreign key (parent_id) references comments(id) on delete set null;

commit;
