import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const source = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
const dashboard = source.match(/^    dashboard\)\n([\s\S]*?)^        ;;/m)[1];
const check = source.match(/^check_unified_entry_images\(\) \{\n[\s\S]*?^\}/m)[0];

test('Dashboard-only preview checks the installed Controller image before starting', () => {
  const result = spawnSync('bash', ['-c', `set -e
    check_container_runtime(){ DOCKER_CMD=engine; }
    load_current_params_from_env(){ CONTROLLER_CONTAINER=r3-controller; }
    configure_unified_entry_version(){ AGENTTEAMS_UNIFIED_ENTRY=1; }
    prepare_unified_entry(){ AGENTTEAMS_DASHBOARD_IMAGE=dash; }
    error(){ echo "$*" >&2; }
    engine(){
      case "$1:$2:\${!#}" in
        container:inspect:r3-controller) [[ "$4" == *io.agentteams.unified-entry* ]] && echo 1 ;;
        image:inspect:dash) echo /dashboard ;;
        *) return 1 ;;
      esac
    }
    _start_dashboard(){ echo started; }
    ${check}
    ${dashboard}
  `], { encoding: 'utf8', env: { PATH: '/usr/bin:/bin' } });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'started');
});

test('Preview upgrades the previous Dashboard default but keeps explicit pins and custom images', () => {
  const upgrade = source.match(/^prepare_upgrade_dashboard\(\) \{\n[\s\S]*?^\}/m)[0];
  const repo = 'test/agentteams/agentteams-dashboard';
  for (const [image, keys, expected, previous = 'v1.4.5'] of [
    ...['v1.4.3', 'v1.4.4'].flatMap((version) => ['', '-unified'].map((suffix) =>
      [repo + ':' + version + suffix, '', repo + ':v1.4.6', version])),
    [repo + ':v1.4.5', '', repo + ':v1.4.6'],
    [repo + ':v1.4.5-unified', '', repo + ':v1.4.6'],
    [repo + ':v1.4.5', ' AGENTTEAMS_DASHBOARD_VERSION ', repo + ':v1.4.5'],
    ['custom/dashboard:pinned', '', 'custom/dashboard:pinned'],
  ]) {
    const result = spawnSync('bash', ['-c', `${upgrade}
      prepare_upgrade_dashboard && printf '%s' "$AGENTTEAMS_DASHBOARD_IMAGE"
    `], { encoding: 'utf8', env: {
      AGENTTEAMS_REGISTRY: 'test', AGENTTEAMS_DASHBOARD_VERSION: previous,
      AGENTTEAMS_DASHBOARD_IMAGE: image, _INSTALL_ENV_KEYS: keys,
    } });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, expected);
  }
});

test('Preview follows the new Core for generated Codex images and respects explicit pins', () => {
  const functions = ['_normalize_version', '_ver_lt', '_supports_deepseek_harness', 'prepare_upgrade_codex', 'resolve_image_tags', 'manager_image_for_runtime']
    .map(name => source.match(new RegExp('^' + name + '\\(\\) \\{\\n[\\s\\S]*?^\\}', 'm'))[0]).join('\n');
  const repo = 'test/agentteams/agentteams-harness-codex:';
  for (const old of ['v1.2.8', 'v1.2.9', 'v1.3.0']) {
    for (const [settings, expected] of [
      [{}, repo + 'v1.3.1'],
      [{ _INSTALL_ENV_KEYS: ' AGENTTEAMS_CODEX_WORKER_IMAGE ' }, repo + old],
      [{ AGENTTEAMS_CODEX_WORKER_IMAGE: 'custom:stable' }, 'custom:stable'],
      [{ AGENTTEAMS_CODEX_WORKER_VERSION: 'v1.2.8' }, repo + 'v1.2.8'],
      [{ AGENTTEAMS_INSTALL_CODEX_WORKER_IMAGE: 'custom:dev' }, 'custom:dev'],
    ]) {
      const result = spawnSync('bash', ['-ec', `${functions}
        prepare_upgrade_codex test/agentteams/agentteams-embedded:${old}
        resolve_image_tags
        manager_image_for_runtime codex
      `], { encoding: 'utf8', env: {
        PATH: '/usr/bin:/bin', AGENTTEAMS_REGISTRY: 'test', AGENTTEAMS_VERSION: 'v1.3.1',
        AGENTTEAMS_CODEX_WORKER_IMAGE: repo + old, ...settings,
      } });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout, expected);
    }
  }
});
