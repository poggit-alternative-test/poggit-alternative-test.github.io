/**
 * DEV ONLY — sample registry used by `npm run dev:mock` so the whole UI can be reviewed
 * (pagination, featured, badges, forks, unavailable plugins…) while the real registry
 * only holds a handful of plugins. Never imported in production builds; see ./mode.ts.
 *
 * Everything is fictional and deterministic (no randomness), so screenshots are stable.
 */

import type { PluginCategory, PluginEntry } from '@/types/plugin';

/** Prefix of every sample plugin id; the README hook uses it to serve the sample README. */
export const MOCK_ID_PREFIX = 'mock/';

type Seed = [name: string, category: PluginCategory, description: string];

/** Extra categories and subcategories per sample plugin (every id exists in mock-taxonomy.ts). */
const CLASSIFICATION: Record<string, { extra?: string[]; subs?: string[] }> = {
  ShopKeeper: { subs: ['shops', 'trading'] },
  CoinPurse: { subs: ['currency', 'banking'] },
  ChatRanks: { extra: ['admin'], subs: ['formatting', 'permissions'] },
  MuteTools: { extra: ['admin'], subs: ['chat-filter', 'moderation'] },
  WorldBorderPlus: { subs: ['management'] },
  SkyIslands: { extra: ['gameplay'], subs: ['generation'] },
  ClaimLand: { subs: ['land-claims', 'anti-grief'] },
  AntiGrief: { subs: ['anti-grief', 'rollback'] },
  MiniGameKit: { subs: ['minigames'] },
  BedWarsLite: { subs: ['minigames', 'pvp'] },
  PetCompanions: { subs: ['pets', 'cosmetics'] },
  ParticleTrails: { subs: ['particles', 'cosmetics'] },
  FormLib: { subs: ['forms-ui'] },
  AsyncTasks: { subs: ['database', 'utilities'] },
  StaffTools: { subs: ['moderation', 'logging'] },
  BackupManager: { subs: ['backup'] },
  ConfigGUI: { subs: ['developer-tools'] },
  QuickWarps: { extra: ['world'], subs: ['teleport'] },
  KitManager: { extra: ['economy'], subs: ['kits', 'shops'] },
  VoteRewards: { extra: ['tools'], subs: ['voting'] },
  LeaderBoards: { subs: ['hud'] },
  RegionFlags: { subs: ['land-claims'] },
  TeleportRequests: { extra: ['world'], subs: ['teleport'] },
  'EconomyAPI Bridge': { extra: ['economy'], subs: ['currency', 'utilities'] },
  EventScheduler: { subs: ['server-management'] },
  CrateKeys: { extra: ['economy'], subs: ['crates'] },
  FurnitureCraft: { extra: ['gameplay'], subs: ['furniture', 'custom-items', 'crates'] },
  MobArena: { subs: ['custom-mobs', 'models-skins'] },
};

const SEEDS: Seed[] = [
  ['ShopKeeper', 'economy', 'Player shops and a global marketplace with per-world prices.'],
  ['CoinPurse', 'economy', 'Lightweight money system with a small API other plugins can use.'],
  ['ChatRanks', 'chat', 'Prefixes, suffixes and chat formats driven by permission groups.'],
  ['MuteTools', 'chat', 'Temporary mutes, chat filters and a staff-only channel.'],
  ['WorldBorderPlus', 'world', 'Per-world borders with shapes, knockback and **pre-generation**.'],
  ['SkyIslands', 'world', 'Generate floating island worlds with configurable layouts.'],
  ['ClaimLand', 'protection', 'Claim chunks with a golden shovel and manage trusted players.'],
  ['AntiGrief', 'protection', 'Log and roll back block changes; protect spawn and builds.'],
  ['MiniGameKit', 'gameplay', 'Framework for arena-based minigames with lobbies and queues.'],
  ['BedWarsLite', 'gameplay', 'Four-team Bed Wars with shop, generators and spectators.'],
  ['PetCompanions', 'fun', 'Cosmetic pets that follow players and react to events.'],
  ['ParticleTrails', 'fun', 'Walking trails and join effects, selectable from a menu.'],
  ['FormLib', 'api', 'Virion for building forms with a fluent, typed API. See [docs](https://example.com/formlib).'],
  ['AsyncTasks', 'api', 'Run database work off the main thread and get a callback back.'],
  ['StaffTools', 'admin', 'Vanish, freeze, inspect inventories and read player history.'],
  ['BackupManager', 'admin', 'Scheduled world and plugin data backups with retention rules.'],
  ['ConfigGUI', 'tools', 'Edit plugin config files in game through forms.'],
  ['CommandAliases', 'tools', 'Create command aliases and macros without writing code.'],
  ['QuickWarps', 'misc', 'Homes, warps and a /back command, with cooldowns per rank.'],
  ['KitManager', 'gameplay', 'Define kits, set cooldowns and sell them through the shop.'],
  ['VoteRewards', 'fun', 'Reward players for voting on server lists with crates and money.'],
  ['LeaderBoards', 'tools', 'Floating text leaderboards for kills, playtime and balance.'],
  ['AuthGate', 'admin', 'Password login, session tokens and brute-force protection.'],
  ['RegionFlags', 'protection', 'Set PvP, build and mob flags per region with a selection wand.'],
  ['TeleportRequests', 'misc', 'Ask-and-accept teleports between players, with expiry.'],
  ['NightVisionPotions', 'fun', 'Toggle effects with commands or signs; permission per effect.'],
  ['EconomyAPI Bridge', 'api', 'Compatibility layer so older plugins can talk to newer economy plugins.'],
  ['EventScheduler', 'admin', 'Run commands and announcements on a schedule.'],
  ['ChatGames', 'chat', 'Unscramble, math and trivia mini games in public chat.'],
  ['CrateKeys', 'gameplay', 'Key crates with weighted rewards, animations and logs.'],
  ['FurnitureCraft', 'content', 'Craft and place decorative furniture; chairs you can sit on, lamps that glow.'],
  ['MobArena', 'content', 'Custom mobs with their own models, drops and spawn rules.'],
];

const NOW = Date.now();
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

const FEATURED = new Set([0, 6, 12]);
// Why each unavailable sample plugin is offline (index in SEEDS -> unavailable_reason).
const UNAVAILABLE_REASONS: Record<number, 'asset-changed' | 'release-missing' | 'repo-changed'> = {
  14: 'asset-changed',
  27: 'release-missing',
  5: 'repo-changed',
};
const UNAVAILABLE = new Set(Object.keys(UNAVAILABLE_REASONS).map(Number));

// Sample plugins with MORE than 5 authors, to see how long author lists look (name -> number of authors).
const CONTRIBUTORS = ['Alex', 'Sam', 'Riley', 'Jordan', 'Casey', 'Morgan', 'Taylor', 'Quinn', 'Avery', 'Rowan', 'Skyler', 'Jamie'];
const MANY_AUTHORS: Record<string, number> = { ClaimLand: 8, MiniGameKit: 12 };

// Sample plugins whose repository was renamed after approval: the id stays, repo_url follows the new name.
const RENAMED: Record<string, string> = { MuteTools: 'MuteToolsPro', CoinPurse: 'PurseCoin' };

export const MOCK_PLUGINS: PluginEntry[] = SEEDS.map(([name, category, description], i) => {
  const major = 1 + (i % 3);
  const tag = `v${major}.${i % 5}.${i % 4}`;
  const count = ((i * 7919) % 5000) + 10;
  const featured = FEATURED.has(i);
  const slug = name.replace(/\s+/g, '');
  const repoSlug = RENAMED[name] ?? slug; // the repository's CURRENT name

  return {
    id: `${MOCK_ID_PREFIX}${slug}`,
    name,
    tag,
    version: tag.slice(1),
    // Some plugins have older submitted versions; a Set keeps the tags unique (they are React keys).
    all_tags: i % 4 === 1 ? [...new Set([tag, `v${major}.0.0`, `v${Math.max(1, major - 1)}.9.0`])] : [tag],
    dev_build:
      i === 2
        ? { tag: 'nightly', download_url: `https://github.com/example/${repoSlug}/releases/download/nightly/${slug}.phar` }
        : null,
    api: i % 3 === 0 ? ['5.0.0', '5.10.0'] : ['5.45.0'],
    author: MANY_AUTHORS[name] ? [`Dev${i % 6}`, ...CONTRIBUTORS.slice(0, MANY_AUTHORS[name] - 1)] : i % 9 === 0 ? [`Dev${i % 6}`, 'Alex', 'Sam', 'Riley', 'Jordan'] : [`Dev${i % 6}`],
    description,
    category,
    extra_categories: CLASSIFICATION[name]?.extra ?? [],
    subcategories: CLASSIFICATION[name]?.subs ?? [],
    icon_path: null,
    // 'data:,' is an empty image: it fails instantly without any network request and
    // makes <PluginIcon> show the plugin's initial, which is what a plugin without an icon gets.
    icon_url: 'data:,',
    repo_url: `https://github.com/example/${repoSlug}`,
    repo_id: 5000 + i,
    download_url: `https://github.com/example/${repoSlug}/releases/download/${tag}/${slug}.phar`,
    download_count: count,
    download_total: count + ((i * 104729) % 20000),
    stargazers_count: (i * 31) % 140,
    // Three badges: i % 5 === 0 has no attestation (Unverified); i % 7 === 2 is attested but its release is mutable
    // (Attested); the rest are attested AND immutable (Verified). i % 9 === 4 has no recorded tier at all (shown as
    // Unverified), and i % 11 === 3 is an old entry stored as "verified" before immutability was recorded: its facts
    // are absent, so it shows as Attested until they are.
    build_tier: i % 9 === 4 ? null : i % 5 === 0 ? 'unverified' : i % 7 === 2 && i % 11 !== 3 ? 'attested' : 'verified',
    ...(i % 11 === 3 ? {} : { attested: i % 5 !== 0, immutable: i % 5 !== 0 && i % 7 !== 2, asset_digest: null }),
    attestation_checked_at: new Date(NOW - (10 + i) * DAY).toISOString(),
    approved_at: new Date(NOW - (SEEDS.length - i) * 4 * DAY).toISOString(),
    last_synced_at: new Date(NOW - 3 * HOUR).toISOString(),
    unavailable: UNAVAILABLE.has(i),
    unavailable_reason: UNAVAILABLE_REASONS[i] ?? null,
    featured,
    featured_marked_at: featured ? new Date(NOW - (3 + i) * DAY).toISOString() : null,
    keywords: [category, name.toLowerCase()],
    fork: i % 11 === 7,
    forked_from: i % 11 === 7 ? `upstream/${slug}` : null,
  };
});

/** README shown on every sample plugin's detail page. Covers the formats real READMEs use. */
export const MOCK_README = `# Sample plugin

This README is sample content from \`npm run dev:mock\`. It is not fetched from GitHub.

A relative link, which must follow the repository's current name: [configuration guide](docs/configuration.md).

## Contents

- [Install](#install)
- [Usage](#usage)
- [Configuration](#configuration)

## Install

1. Download the \`.phar\` from the release page.
2. Drop it into your server's \`plugins/\` folder.
3. Restart the server.

> [!NOTE]
> Requires PocketMine-MP API 5.x.

> [!WARNING]
> Back up your \`players/\` folder before upgrading from 1.x.

## Usage

| Command | Permission | Description |
|---|---|---|
| \`/shop\` | \`shop.use\` | Open the shop menu |
| \`/shop sell\` | \`shop.sell\` | Sell the item in your hand |
| \`/shop admin\` | \`shop.admin\` | Edit prices |

Press <kbd>Esc</kbd> to close the menu.

- [x] Per-world prices
- [x] Permission per command
- [ ] Web dashboard

## Configuration

\`\`\`yaml
# config.yml
currency-symbol: "$"
sell-multiplier: 0.5
worlds:
  - world
  - nether
\`\`\`

<details>
<summary>Troubleshooting</summary>

If the menu doesn't open, check that **forms** are enabled and that you have the \`shop.use\` permission.

</details>

## License

MIT
`;
