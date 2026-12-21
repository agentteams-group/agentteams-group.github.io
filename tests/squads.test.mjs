import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

test('the squad catalog links unique local templates and matching skills', () => {
  const base = new URL('../public/examples/', import.meta.url);
  const read = path => JSON.parse(readFileSync(new URL(path, base), 'utf8'));
  const { version, squads } = read('squads.json');
  assert.equal(version, 1);
  assert.equal(new Set(squads).size, squads.length);
  for (const id of squads) {
    assert.match(id, /^[a-z][a-z0-9-]{0,47}$/);
    const manifest = read(id + '/manifest.json');
    assert.ok(manifest.form.title);
    assert.deepEqual(manifest.agents.map(a => a.role).sort(), manifest.skills.map(s => s.role).sort());
    for (const skill of manifest.skills) assert.ok(existsSync(new URL(id + '/' + skill.path, base)));
    if (id === 'development-squad') {
      assert.equal(manifest.mcps[0].secureInput.provider, 'github');
      assert.deepEqual(manifest.form.fields.map(f => f.key), ['name', 'repository', 'model']);
    }
  }
});

test('the debate template deploys a separate host and two sides without GitHub', () => {
  const base = new URL('../public/examples/', import.meta.url);
  const { squads } = JSON.parse(readFileSync(new URL('squads.json', base), 'utf8'));
  assert.deepEqual(squads.filter(id => id === 'development-squad' || id === 'debate-squad'),
    ['development-squad', 'debate-squad']);

  const folder = new URL('debate-squad/', base);
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', folder), 'utf8'));
  assert.equal(manifest.form.title, '部署辩论赛小队');
  assert.equal(manifest.team.name, 'debate-cup');
  assert.deepEqual(manifest.form.fields.map(field => field.key), ['name', 'model']);
  assert.deepEqual(manifest.agents.map(({ role, runtime }) => [role, runtime]),
    [['leader', 'codex'], ['pro', 'codex'], ['con', 'codex']]);
  assert.deepEqual(manifest.mcps, []);

  for (const { name, path } of manifest.skills) {
    const skill = readFileSync(new URL(path, folder), 'utf8');
    assert.ok(skill.startsWith(`---\nname: ${name}\n`));
    if (name === 'debate-squad-host') {
      assert.match(skill, /由你独立完成.*赛后报告/);
      assert.match(skill, /不把报告工作并入.*结辩/);
    } else {
      assert.match(skill, /不制作赛后报告/);
    }
  }
});

test('HappyWan preview is available by path only and ships three role skills', () => {
  const base = new URL('../public/examples/', import.meta.url);
  const id = 'happywan-video-squad';
  const read = path => readFileSync(new URL(path, base), 'utf8');
  assert.ok(!JSON.parse(read('squads.json')).squads.includes(id));
  const manifest = JSON.parse(read(id + '/manifest.json'));
  assert.deepEqual(manifest.form.fields.map(f => f.key), ['name', 'model']);
  assert.deepEqual(manifest.agents.map(a => a.role), ['leader', 'storyboard', 'producer']);
  assert.deepEqual(manifest.skills.map(s => s.role), manifest.agents.map(a => a.role));
  for (const { name, path } of manifest.skills) {
    assert.equal(path, 'v1/' + name + '/SKILL.md');
    const skill = read(id + '/' + path);
    assert.ok(skill.startsWith('---\nname: ' + name + '\n'));
    assert.ok(skill.includes('\nversion: ' + manifest.version + '\n---'));
  }
});
