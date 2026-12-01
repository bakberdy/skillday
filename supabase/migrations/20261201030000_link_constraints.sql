-- Links shown to other users must be plain http(s) URLs.
alter table profiles
  add constraint profiles_skill_sample_url_http
  check (skill_sample_url is null or skill_sample_url ~* '^https?://');

alter table deliveries
  add constraint deliveries_link_http
  check (link ~* '^https?://');

alter table profiles
  add constraint profiles_telegram_username_format
  check (telegram_username is null or telegram_username ~ '^[A-Za-z0-9_]{5,32}$');
