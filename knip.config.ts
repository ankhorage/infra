import { createKnipConfig } from '@ankhorage/devtools/knip';

export default createKnipConfig({
  entry: ['examples/basic-usage/main.ts', 'examples/hydradb-composition/main.ts'],
  ignoreDependencies: [
    '@ankhorage/db-postgres',
    '@ankhorage/infra-cerbos',
    '@ankhorage/infra-docker-compose',
    '@ankhorage/infra-ec2',
    '@ankhorage/infra-hydradb',
    '@ankhorage/infra-minikube',
    '@ankhorage/infra-s3',
    '@ankhorage/infra-supabase-vault',
  ],
  ignoreFiles: [
    '.prettierrc.js',
    'eslint.config.mjs',
    'eslint.local.config.mjs',
    'paradox.config.ts',
    'prettier.local.config.js',
  ],
});
