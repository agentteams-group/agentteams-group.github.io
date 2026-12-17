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
        inspect:--format:r3-controller) echo sha256:installed ;;
        image:inspect:sha256:installed) echo 1 ;;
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
