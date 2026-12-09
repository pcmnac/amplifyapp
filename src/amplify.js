import { Amplify } from 'aws-amplify';
import { buildAmplifyConfig } from './config.js';

/** Configures Amplify from the environment; returns the list of missing variables (empty when ready). */
export function configureAmplify(env = import.meta.env) {
  const { config, missing } = buildAmplifyConfig(env);
  if (config) Amplify.configure(config);
  return missing ?? [];
}
