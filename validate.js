// Offline manifest validation with the same package the Forge CLI uses (no app registration needed).
import { validate } from '@forge/manifest';

const result = await validate(false, process.argv[2] ?? 'manifest.yml');
for (const error of result.errors ?? []) {
  console.log(`${error.level ?? 'error'}: ${error.message}`);
}
console.log(result.success ? 'manifest valid' : 'manifest INVALID');
process.exit(result.success ? 0 : 1);
