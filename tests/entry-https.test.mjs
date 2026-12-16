import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const script = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
const configure = script.match(/^configure_unified_entry_version\(\) \{\n[\s\S]*?^\}/m)[0];

test('HTTPS port is opt-in and requires a distinct port on unified entry', () => {
  for (const [port, unified, expected] of [
    ['', '0', 0], ['', '1', 0], ['19443', '1', 0], ['19443', '0', 1],
    ['18080', '1', 1], ['0', '1', 1], ['65536', '1', 1], ['invalid', '1', 1],
  ]) {
    const result = spawnSync('bash', ['-c', `_ver_lt() { return 1; }
      ${configure}
      configure_unified_entry_version`], {
      env: { AGENTTEAMS_PORT_GATEWAY: '18080', AGENTTEAMS_UNIFIED_ENTRY: unified, AGENTTEAMS_PORT_HTTPS: port },
    });
    assert.equal(result.status, expected, port);
  }
});
