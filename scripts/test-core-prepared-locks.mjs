/**
 * Optional offline lock test. Run from the repo root, as a non-root user:
 * node scripts/test-core-prepared-locks.mjs /absolute/path/to/postgresql/bin
 * Never connects to a server. Only a new local temp cluster is used.
 * The first standalone process exits with its transaction prepared, so the
 * second process sees real locks. This cannot verify simultaneous sessions.
 */
import { readFileSync as read, readdirSync as ls, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
const binDir = process.argv[2];
if (!binDir || !isAbsolute(binDir))
  throw new Error('Supply an absolute directory with postgres and initdb');
if (process.getuid?.() === 0) throw new Error('Standalone postgres needs an unprivileged user');
const data = mkdtempSync(join(tmpdir(), 'opptrack-locks-'));
const get = (path) => read(path, 'utf8');
const start = Date.now();
function call(bin, args, input = '') {
  const p = spawnSync(join(binDir, bin), args, {
    env: { PATH: process.env.PATH, LD_LIBRARY_PATH: join(binDir, '..', 'lib'), LC_ALL: 'C' },
    input,
    encoding: 'utf8',
    maxBuffer: 10000000,
  });
  if (p.error || p.status !== 0 || p.stderr.match(/ERROR:|FATAL:|PANIC:/)) {
    console.error(p.error, p.status, p.stderr?.slice(0, 850), p.stdout?.slice(-240));
    throw Error('failure');
  }
  return p.stdout;
}
try {
  console.log(call('postgres', ['--version']).trim());
  call('initdb', [
    '-U',
    'localtest',
    '--auth-local=trust',
    '--auth-host=reject',
    '--locale=C',
    '--encoding=UTF8',
    '-D',
    data,
  ]);
  function run(...sql) {
    return call(
      'postgres',
      [
        '--single',
        '-D',
        data,
        '-c',
        'max_prepared_transactions=4',
        '-c',
        'listen_addresses=',
        '-c',
        'unix_socket_directories=',
        '-j',
        'postgres',
      ],
      sql.map((x) => x.trim().replace(/\n\s*\n/g, '\n') + '\n\n').join(''),
    );
  }
  function parse(out, key) {
    const row = out.split('\n').find((x) => x.includes(key + ' = "'));
    if (!row) throw Error('Missing ' + key + ': ' + out.slice(-600));
    return JSON.parse(row.slice(row.indexOf(' = "') + 4, row.lastIndexOf('}') + 1));
  }
  const migrations = ls('supabase/migrations')
    .filter((x) => x.endsWith('.sql'))
    .sort();
  const fp = get('scripts/hosted-core-contention-fingerprint.sql');
  const fingerprint = () => parse(run(fp), 'core_contention_fingerprint');
  const owner = '11111111-1111-4111-8111-111111111111';
  run(
    get('supabase/tests/bootstrap.sql'),
    ...migrations.map((f) => get('supabase/migrations/' + f)),
    "insert into auth.users(id) values('" + owner + "');",
    "select public.configure_tracker_owner('" + owner + "');",
    "update public.sources set enabled=true,adapter='hq-ics-v1',cadence_seconds=21600 where id='fsu-hq-public-export';",
  );
  console.log('Migrations applied:', migrations.length);
  let cases = 0;
  const allIds = ['fsu-calendar-api', 'fsu-hq-public-export', 'fsu-music-events'];
  for (let mask = 1; mask < 8; ++mask) {
    const ids = allIds.filter((id, i) => mask & (1 << i));
    const count = ids.length;
    for (const target of ids) {
      run(
        "update public.sources set next_poll_at=CASE WHEN id=ANY(ARRAY['" +
          ids.join("','") +
          "']) THEN now()-interval '2 hours' ELSE now()+interval '2 hours' END where enabled;",
      );
      run("update public.sources set next_poll_at=now()-interval '3 hours' where id='" + target + "';");
      const before = fingerprint();
      assert.deepEqual(
        before.dueCoreSources.map((x) => x.sourceId),
        ids,
      );
      const begin =
        "begin; set local lock_timeout='2s'; set local statement_timeout='6s'; set local role service_role;";
      const lease = (limit) =>
        "select jsonb_build_object('pid',pg_backend_pid(),'claimed',coalesce(jsonb_agg(id order by id),'[]'::jsonb),'valid',coalesce(bool_and(lease_token is not null and lease_until>clock_timestamp()),true)) as observed from public.lease_due_sources(" +
        limit +
        ',30);';
      const check =
        "select jsonb_build_object('prepared',(select count(*) from pg_prepared_xacts where gid='held_a'),'heldLocks',(select count(*) from pg_locks where pid is null and granted and relation='public.sources'::regclass)) as locks;";
      const a = parse(run(begin, lease(1), "reset role; prepare transaction 'held_a';"), 'observed');
      const during = fingerprint();
      const bStart = Date.now();
      const bOut = run(check, begin, lease(3), 'rollback;');
      const ms = Date.now() - bStart;
      const b = parse(bOut, 'observed'),
        locks = parse(bOut, 'locks');
      const beforeUndo = parse(run(check, "rollback prepared 'held_a';"), 'locks');
      const after = fingerprint(),
        clean = parse(run(check), 'locks');
      assert.deepEqual(a.claimed, [target]);
      assert.equal(b.claimed.length, count - 1);
      assert.equal(a.valid && b.valid, true);
      assert.notEqual(a.pid, b.pid);
      assert.deepEqual([...a.claimed, ...b.claimed].sort(), ids);
      assert.equal(locks.prepared, 1);
      assert.ok(locks.heldLocks > 0);
      assert.deepEqual(beforeUndo, locks);
      assert.deepEqual(clean, { prepared: 0, heldLocks: 0 });
      for (const key of [
        'sources',
        'sourceRuns',
        'decisions',
        'calendarCommands',
        'committedLeases',
        'dueCoreSources',
      ]) {
        assert.deepEqual(after[key], before[key]);
        assert.deepEqual(during[key], before[key]);
      }
      assert.equal(after.committedLeases, 0);
      cases++;
      console.log('PASS', ids, 'first', target, 'remaining', b.claimed, ms + 'ms');
    }
  }
  assert.equal(cases, 12);
  console.log('12/12 offline prepared-lock checks passed in', Date.now() - start, 'ms');
} finally {
  rmSync(data, { recursive: true, force: true });
}
