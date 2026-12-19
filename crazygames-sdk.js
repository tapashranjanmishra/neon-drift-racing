'use strict';
// CrazyGames HTML5 SDK v3. Ads are gated by the platform; see ads.js.
ND.sdk = {
  enabled: false,
  api: null,
  started: false,
  loading: false,
  initPromise: null,
  url: 'https://sdk.crazygames.com/crazygames-sdk-v3.js',
  // Bound startup waits; late SDK responses cannot replace an active local session.
  timeout(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('SDK timeout')), ms);
      Promise.resolve(promise).then(
        value => { clearTimeout(timer); resolve(value); },
        error => { clearTimeout(timer); reject(error); }
      );
    });
  },
  loadScript() {
    if (window.CrazyGames?.SDK) return Promise.resolve(window.CrazyGames.SDK);
    // Direct file previews work offline. Embedded games must not rely on their own host name.
    if (location.protocol === 'file:') return Promise.resolve(null);
    const host = location.hostname;
    const local = host === 'localhost' || host === '127.0.0.1' || new URLSearchParams(location.search).get('useLocalSdk') === 'true';
    const platform = host === 'crazygames.com' || host.endsWith('.crazygames.com');
    if (window.top === window && !local && !platform) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = this.url;
      script.async = true;
      const timer = setTimeout(() => finish(new Error('SDK script timeout')), 5000);
      const finish = error => {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        if (error) { script.remove(); reject(error); }
        else resolve(window.CrazyGames?.SDK || null);
      };
      script.onload = () => finish();
      script.onerror = () => finish(new Error('SDK script unavailable'));
      document.head.appendChild(script);
    });
  },
  init() {
    if (!this.initPromise) this.initPromise = this.initialize();
    return this.initPromise;
  },
  async initialize() {
    try {
      const api = await this.loadScript();
      if (!api) return false;
      await this.timeout(api.init(), 10000);
      if (!['crazygames', 'local'].includes(api.environment)) return false;
      this.api = api;
      this.enabled = true;
    } catch (error) {
      console.warn('[Neon Drift] SDK unavailable; using standalone saves.', error);
      return false;
    }
    this.loadingStart();
    const mute = settings => {
      ND.audio.platformMute = !!settings?.muteAudio;
      ND.audio.sync();
    };
    this.call(api => mute(api.game.settings));
    this.call(api => api.game.addSettingsChangeListener(mute));
    return true;
  },
  call(fn) {
    if (!this.enabled) return;
    try {
      const result = fn(this.api);
      if (result?.catch) result.catch(error => console.warn('[Neon Drift] SDK event failed.', error));
      return result;
    } catch (error) {
      console.warn('[Neon Drift] SDK event failed.', error);
    }
  },
  loadingStart() {
    if (!this.enabled || this.loading) return;
    this.loading = true;
    this.call(api => api.game.loadingStart());
  },
  loadingStop() {
    if (!this.enabled || !this.loading) return;
    this.loading = false;
    this.call(api => api.game.loadingStop());
  },
  start() {
    if (!this.enabled || this.started) return;
    this.started = true;
    this.call(api => api.game.gameplayStart());
  },
  stop() {
    if (!this.enabled || !this.started) return;
    this.started = false;
    this.call(api => api.game.gameplayStop());
  },
  // Do not swallow data errors: storage must distinguish missing data from failed reads.
  load() { return this.api.data.getItem(ND.key); },
  save(serialized) { this.api.data.setItem(ND.key, serialized); },
  ad(type, callbacks) { return this.api.ad.requestAd(type, callbacks); }
};
