begin;

create temporary table guest_code_map (
  name_key text primary key,
  invite_code text not null unique,
  max_guests integer not null,
  table_number text
) on commit drop;

insert into guest_code_map (name_key, invite_code, max_guests, table_number)
values
  ('mr. abebe kebede & family', '65bb4e14111fc3d750689b0200907214', 3, 'ጠረጴዛ 4 (Table 4)'),
  ('ms. sara mekonnen', '38c3665786076a517efa342c52042133', 1, null),
  ('dr. daniel tesfaye', '0e162c78fd0230b37bb4d7194bd35f00', 1, 'VIP 1');

create temporary table guest_merge_rows on commit drop as
select
  guest.id,
  code_map.name_key,
  code_map.invite_code,
  code_map.max_guests,
  code_map.table_number,
  guest.checked_in,
  guest.checked_in_at,
  guest.rsvp_status,
  guest.attending_count,
  guest.updated_at,
  row_number() over (
    partition by code_map.name_key
    order by
      guest.checked_in desc,
      (guest.rsvp_status <> 'pending') desc,
      guest.updated_at desc nulls last,
      guest.id
  ) as row_rank
from public.guests as guest
join guest_code_map as code_map
  on lower(trim(guest.full_name_en)) = code_map.name_key;

create temporary table guest_merge_state on commit drop as
select
  name_key,
  (array_agg(id order by row_rank))[1] as keep_id,
  bool_or(checked_in) as any_checked_in,
  min(checked_in_at) filter (where checked_in_at is not null) as first_checked_in_at,
  (array_agg(rsvp_status order by row_rank))[1] as selected_rsvp_status,
  (array_agg(attending_count order by row_rank))[1] as selected_attending_count,
  max(updated_at) as latest_updated_at
from guest_merge_rows
group by name_key;

update public.blessings as blessing
set guest_id = merge_state.keep_id
from guest_merge_rows as duplicate
join guest_merge_state as merge_state using (name_key)
where duplicate.row_rank > 1
  and blessing.guest_id = duplicate.id;

update public.guests as guest
set
  invite_code = code_map.invite_code,
  max_guests = code_map.max_guests,
  table_number = code_map.table_number,
  rsvp_status = case
    when merge_state.any_checked_in then 'attending'
    else merge_state.selected_rsvp_status
  end,
  attending_count = case
    when merge_state.any_checked_in then least(code_map.max_guests, greatest(merge_state.selected_attending_count, 1))
    when merge_state.selected_rsvp_status = 'attending' then least(code_map.max_guests, greatest(merge_state.selected_attending_count, 1))
    when merge_state.selected_rsvp_status = 'declined' then 0
    else 0
  end,
  checked_in = merge_state.any_checked_in,
  checked_in_at = merge_state.first_checked_in_at,
  updated_at = merge_state.latest_updated_at
from guest_code_map as code_map
join guest_merge_state as merge_state using (name_key)
where guest.id = merge_state.keep_id;

delete from public.guests as guest
using guest_merge_rows as duplicate
where guest.id = duplicate.id
  and duplicate.row_rank > 1;

commit;
