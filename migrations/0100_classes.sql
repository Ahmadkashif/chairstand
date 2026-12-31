create table class (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  name text not null,
  note text not null default '',
  -- The instructor who runs it. Members see only their own classes.
  leader_id text references user(id) on delete set null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index class_workspace on class (workspace_id, name);

create table person (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  class_id text not null references class(id) on delete cascade,
  name text not null,
  note text not null default '',
  -- What the person said yes to, and when.
  camera_ok integer not null default 0,
  share_ok integer not null default 0,
  agreed_on text,
  gone integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index person_class on person (class_id, name);

create table test (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  person_id text not null references person(id) on delete cascade,
  -- chair: full stands in 30 seconds. balance: seconds on one leg.
  kind text not null check (kind in ('chair', 'balance')),
  day text not null,
  score real not null,
  arms integer not null default 0,
  -- How it was counted, and what the camera said before a person looked at it.
  how text not null check (how in ('camera', 'tap', 'typed')),
  seen integer,
  note text not null default '',
  by_name text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unique (person_id, kind, day)
);

-- What was said and done after a low test.
create table talk (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  person_id text not null references person(id) on delete cascade,
  day text not null,
  text text not null,
  by_name text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index talk_person on talk (person_id, day);
