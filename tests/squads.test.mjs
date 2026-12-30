import { createHash } from "node:crypto";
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
    assert.match(manifest.team.name, /^[a-z](?:[a-z0-9-]{0,8}[a-z0-9])?$/);
    // Manager discovery uses the catalog even when no client form is offered.
    if (manifest.deploymentMode === 'manager-only') {
      assert.ok(manifest.title);
      assert.ok(manifest.managerDeployment.instructions.length);
      assert.equal('form' in manifest, false);
    } else {
      assert.ok(manifest.form.title);
    }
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
      assert.match(skill, /单次发言上限和计数口径写入每个节点/);
      assert.match(skill, /逐条核对实际提交的 summary/);
      assert.match(skill, /每方三次、合计六次/);
      assert.match(skill, /由你独立完成.*赛后报告/);
      assert.match(skill, /不把报告工作并入.*结辩/);
    } else {
      assert.match(skill, /优先遵守上限/);
      assert.match(skill, /仅在没有长度限制时默认/);
      assert.match(skill, /不制作赛后报告/);
    }
  }
});

test('HappyWan uses its official team name and ships three role skills', () => {
  const base = new URL('../public/examples/', import.meta.url);
  const id = 'happywan-video-squad';
  const read = path => readFileSync(new URL(path, base), 'utf8');
  const manifest = JSON.parse(read(id + '/manifest.json'));
  assert.equal(manifest.team.name, 'happywan');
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

test('HappyWan Manager instructions pin both generation archives to the right Workers', () => {
  const base = new URL('../public/examples/happywan-video-squad/', import.meta.url);
  const { managerDeployment } = JSON.parse(readFileSync(new URL('manifest.json', base), 'utf8'));
  const extras = managerDeployment.additionalSkills;
  assert.deepEqual(extras.map(s => [s.role, s.name]), [
    ['storyboard', 'wan-image-generate'], ['producer', 'happywan-video-generate'],
  ]);
  for (const skill of extras) {
    const path = 'v1/' + skill.name + '-' + skill.version + '.zip';
    assert.equal(skill.url, 'https://agentteams.cloud/skills/happywan-video-squad/' + path);
    assert.equal(createHash('sha256').update(readFileSync(new URL(path, base))).digest('hex'), skill.sha256);
    assert.deepEqual(skill.secureInput, { provider: 'agent-env', field: 'HAPPYWAN_API_KEY' });
  }
});

test('PPT squad stays off the catalog and ships the complete three-role kit', () => {
  const base = new URL('../public/examples/ppt-squad/', import.meta.url);
  const read = path => readFileSync(new URL(path, base));
  assert.ok(!JSON.parse(read('../squads.json')).squads.includes('ppt-squad'));
  const { team, agents, skills, managerDeployment } = JSON.parse(read('manifest.json'));
  assert.equal(team.name, 'ppt-team');
  const roles = ['leader', 'writer', 'designer'];
  assert.deepEqual(agents.map(a => a.role), roles);
  assert.deepEqual(skills.map(s => s.role), roles);
  const { rolePackages, bundle } = managerDeployment;
  assert.deepEqual(rolePackages.map(p => p.role), roles);
  const prefix = 'https://agentteams.cloud/skills/ppt-squad/v1/';
  for (const item of [...rolePackages, bundle]) {
    assert.ok(item.url.startsWith(prefix));
    const file = read('v1/' + item.url.slice(prefix.length));
    assert.equal(createHash('sha256').update(file).digest('hex'), item.sha256);
  }
  for (const { role, name, path } of skills) {
    assert.equal(rolePackages.find(p => p.role === role).url, prefix + name + '.zip');
    assert.ok(read(path).includes('name: ' + name + '\n'));
    assert.ok(read('v1/' + name + '/SOUL.md').length);
  }
});

test('music template ships an executable producer and independent role packages', () => {
  const id = 'happyshrimp-music-squad';
  const base = new URL('../public/examples/' + id + '/', import.meta.url);
  const read = file => readFileSync(new URL(file, base));
  assert.ok(JSON.parse(read('../squads.json')).squads.includes(id));
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.deploymentMode, 'manager-only');
  assert.equal(manifest.title, 'HappyShrimp 音乐小队');
  assert.equal(manifest.team.name, 'music-team');
  const { agents, skills, managerDeployment } = manifest;
  assert.deepEqual(agents.map(a => a.role), ['leader', 'writer', 'producer']);
  for (const { role, name, path } of skills) {
    const pkg = managerDeployment.rolePackages.find(p => p.role === role);
    assert.equal(pkg.name, name);
    assert.equal(pkg.url, 'https://agentteams.cloud/skills/' + id + '/v1/' + name + '.zip');
    assert.equal(createHash('sha256').update(read('v1/' + name + '.zip')).digest('hex'), pkg.sha256);
    assert.ok(read(path).toString().startsWith('---\nname: ' + name + '\n'));
  }
  assert.doesNotMatch(read(skills[0].path).toString(), /workbenches/);
  assert.match(read(skills[0].path).toString(), /音乐制作节点标题/);
  assert.match(read(skills[2].files[0]).toString(), /MODEL = "happyshrimp-2.0"/);
});
