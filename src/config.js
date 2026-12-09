// Amplify settings come from VITE_* environment variables (see .env.example), never from committed files.
// They end up in the public bundle: only identifiers belong here, never secrets.

const AUTH_MODES = ['apiKey', 'userPool'];

/**
 * Builds the Amplify v6 resources config from an env-like object.
 * Returns `{ config }` when complete, or `{ missing }` listing every variable that is absent or invalid.
 */
export function buildAmplifyConfig(env) {
  const authMode = env.VITE_APPSYNC_AUTH_MODE || 'apiKey';
  const required = [
    'VITE_AWS_REGION',
    'VITE_USER_POOL_ID',
    'VITE_USER_POOL_CLIENT_ID',
    'VITE_IDENTITY_POOL_ID',
    'VITE_S3_BUCKET',
    'VITE_APPSYNC_ENDPOINT',
  ];
  if (authMode === 'apiKey') required.push('VITE_APPSYNC_API_KEY');

  const missing = required.filter((name) => !env[name]);
  if (!AUTH_MODES.includes(authMode))
    missing.push('VITE_APPSYNC_AUTH_MODE (apiKey or userPool)');
  if (missing.length > 0) return { missing };

  const region = env.VITE_AWS_REGION;
  const graphql = {
    endpoint: env.VITE_APPSYNC_ENDPOINT,
    region,
    defaultAuthMode: authMode,
  };
  if (authMode === 'apiKey') graphql.apiKey = env.VITE_APPSYNC_API_KEY;

  return {
    config: {
      Auth: {
        Cognito: {
          userPoolId: env.VITE_USER_POOL_ID,
          userPoolClientId: env.VITE_USER_POOL_CLIENT_ID,
          identityPoolId: env.VITE_IDENTITY_POOL_ID,
        },
      },
      API: { GraphQL: graphql },
      Storage: { S3: { bucket: env.VITE_S3_BUCKET, region } },
    },
  };
}
