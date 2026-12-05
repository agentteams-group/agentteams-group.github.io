import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const source = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
const prepare = source.match(/^prepare_bwrap_apparmor\(\) \{\n[\s\S]*?^\}/m)[0];

for (const [engine, security, label, loadStatus, ready, status] of [
  ['docker', '["name=apparmor"]', '1', 0, 1, 0],
  ['podman', 'true', '1', 0, 1, 0],
  ['docker', '["name=seccomp"]', '1', 0, 0, 0],
  ['podman', 'false', '1', 0, 0, 0],
  ['podman', 'true', '', 0, 0, 0],
  ['podman', 'true', '1', 1, 0, 1],
]) {
  test(`Codex host preparation ${engine} security=${security} marker=${label} loader=${loadStatus}`, () => {
    const shell = `
      uname() { echo Linux; }
      cat() { echo Y; }
      engine() { if [ "$1" = image ]; then echo "$LABEL"; else echo "$SECURITY"; fi; }
      docker() { engine "$@"; }
      podman() { engine "$@"; }
      install_bwrap_apparmor_profile() { return "$LOAD_STATUS"; }
      ${prepare}
      prepare_bwrap_apparmor
      rc=$?
      echo "$BWRAP_APPARMOR_READY"
      exit "$rc"
    `;
    const result = spawnSync('bash', ['-c', shell], { encoding: 'utf8', env: {
      DOCKER_CMD: engine, SECURITY: security, LABEL: label, LOAD_STATUS: String(loadStatus),
      AGENTTEAMS_USE_EMBEDDED: '1', EMBEDDED_IMAGE: 'example/embedded:v1.2.9',
    }});
    assert.equal(result.status, status, result.stderr);
    assert.equal(result.stdout.trim(), String(ready));
  });
}
