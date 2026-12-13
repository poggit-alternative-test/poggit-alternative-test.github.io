/**
 * Application-wide constants.
 */

/**
 * Brand name for display purposes.
 */
export const BRAND_NAME = 'Axolotl-PM';

/**
 * Number of plugins to display per page in the plugin list.
 */
export const PLUGINS_PER_PAGE = 24;

/**
 * URL to Axolotl's own default plugin icon.
 * Used as the final fallback in the three-tier icon resolution chain
 * (submitted icon_path → assets/icon.png → this constant).
 */
export const DEFAULT_PLUGIN_ICON =
  'https://raw.githubusercontent.com/poggit-alternative-test/poggit-alternative-test.github.io/HEAD/public/default-plugin.svg';

/**
 * Path to the site logo SVG (header nav logo).
 */
export const SITE_LOGO = '/axolotl-logo.svg';

/**
 * Path to the GitHub attribution SVG (footer GitHub link).
 */
export const GIT_LOGO = '/axolotl-git.svg';

/**
 * The GitHub org / repo that holds data/index.json.
 */
export const REGISTRY_REPO = 'poggit-alternative-test/plugin-registry';

/**
 * GitHub URLs for the registry repo, derived from REGISTRY_REPO so switching
 * orgs (e.g. back to axolotl-pm) is a one-line change above.
 * `/blob/HEAD/` resolves to the default branch server-side.
 */
export const REGISTRY_URL = `https://github.com/${REGISTRY_REPO}`;
export const REGISTRY_FORK_URL = `${REGISTRY_URL}/fork`;
export const CONTRIBUTING_URL = `${REGISTRY_URL}/blob/HEAD/CONTRIBUTING.md`;

/**
 * The CI actions repo that signs verified builds (SLSA attestation).
 * Intentionally still under axolotl-pm: it does not exist in the
 * poggit-alternative-test org, and the registry workflows verify attestations
 * against this exact signer — see SIGNER_WORKFLOW in validate-pr.yml / approve-pr.yml.
 */
export const ACTIONS_REPO_URL = 'https://github.com/axolotl-pm/pmmp-plugin-actions';

/**
 * Base URL for raw content from the registry repo.
 * Uses /HEAD/ — GitHub resolves this to the default branch server-side.
 */
export const REGISTRY_RAW_BASE =
  'https://raw.githubusercontent.com/poggit-alternative-test/plugin-registry/HEAD';

/**
 * URL for the plugin index JSON.
 */
export const REGISTRY_INDEX_URL = `${REGISTRY_RAW_BASE}/data/index.json`;
