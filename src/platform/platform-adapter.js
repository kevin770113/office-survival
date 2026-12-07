/**
 * Multi-platform adapter (Cloudflare Pages / itch.io / future AdSense H5 Games Ads)
 * Includes iframe-safe localStorage fallback so privacy mode never crashes the game.
 */
const memoryStorage = new Map();

export const platformAdapter = {
  platform: 'web',

  init() {
    // Future: detect itch.io / CrazyGames / AdSense H5 Games Ads SDK here
    this.platform = 'web';
  },

  save(key, value) {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    memoryStorage.set(key, str);
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, str);
    } catch {
      // Blocked inside third-party iframe or private browsing -> memory fallback active
    }
  },

  load(key) {
    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) return raw;
      } catch {
        // Fallback to memory
      }
    }
    return memoryStorage.has(key) ? memoryStorage.get(key) : null;
  },

  remove(key) {
    memoryStorage.delete(key);
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  },

  /**
   * Future rewarded ad hook (no-op during initial organic launch)
   */
  async showRewardedAd(_placementId) {
    return { supported: false, rewarded: false };
  },
};
