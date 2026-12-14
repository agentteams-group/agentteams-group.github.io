import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import test from 'node:test';

test('the squad catalog links unique local templates and matching skills', () => {
  const base = new URL('../public/skills/', import.meta.url);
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
