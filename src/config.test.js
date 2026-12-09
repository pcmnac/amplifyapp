import { describe, expect, it } from 'vitest';
import { buildAmplifyConfig } from './config.js';

const env = {
  VITE_AWS_REGION: 'us-east-1',
  VITE_USER_POOL_ID: 'us-east-1_testpool',
  VITE_USER_POOL_CLIENT_ID: 'testclient',
  VITE_IDENTITY_POOL_ID: 'us-east-1:00000000-0000-0000-0000-000000000000',
  VITE_S3_BUCKET: 'test-bucket',
  VITE_APPSYNC_ENDPOINT: 'https://api.example.test/graphql',
  VITE_APPSYNC_API_KEY: 'da2-test',
};

describe('buildAmplifyConfig', () => {
  it('builds the Amplify v6 resources config with API key mode by default', () => {
    const { config, missing } = buildAmplifyConfig(env);
    expect(missing).toBeUndefined();
    expect(config.Auth.Cognito).toEqual({
      userPoolId: 'us-east-1_testpool',
      userPoolClientId: 'testclient',
      identityPoolId: 'us-east-1:00000000-0000-0000-0000-000000000000',
    });
    expect(config.API.GraphQL).toEqual({
      endpoint: 'https://api.example.test/graphql',
      region: 'us-east-1',
      defaultAuthMode: 'apiKey',
      apiKey: 'da2-test',
    });
    expect(config.Storage.S3).toEqual({
      bucket: 'test-bucket',
      region: 'us-east-1',
    });
  });

  it('lists every missing variable instead of configuring', () => {
    const { config, missing } = buildAmplifyConfig({
      VITE_AWS_REGION: 'us-east-1',
    });
    expect(config).toBeUndefined();
    expect(missing).toContain('VITE_USER_POOL_ID');
    expect(missing).toContain('VITE_APPSYNC_API_KEY');
    expect(missing).not.toContain('VITE_AWS_REGION');
  });

  it('does not need an API key in userPool mode', () => {
    const { VITE_APPSYNC_API_KEY, ...rest } = env;
    void VITE_APPSYNC_API_KEY;
    const { config } = buildAmplifyConfig({
      ...rest,
      VITE_APPSYNC_AUTH_MODE: 'userPool',
    });
    expect(config.API.GraphQL.defaultAuthMode).toBe('userPool');
    expect(config.API.GraphQL.apiKey).toBeUndefined();
  });

  it('rejects an unknown auth mode', () => {
    const { missing } = buildAmplifyConfig({
      ...env,
      VITE_APPSYNC_AUTH_MODE: 'iam',
    });
    expect(missing).toEqual(['VITE_APPSYNC_AUTH_MODE (apiKey or userPool)']);
  });
});
