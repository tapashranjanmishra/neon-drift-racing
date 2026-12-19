'use strict';
// CrazyGames owns launch-phase and ad-frequency decisions. The public HTML5
// API has no documented preflight availability flag. A successful midgame
// callback establishes availability; until then there are no rewarded offers.
ND.ads = {
  busy: false, confirmed: false, disabled: false, lastAd: -Infinity,
  reviveSeen: false, reviveCost: 100, rewardInterval: 180000,
  async detectAdblock() {
    if (!this.available() || typeof ND.sdk.api.ad.hasAdblock !== 'function') return;
    try {
      if (await ND.sdk.api.ad.hasAdblock()) {
        this.disabled = true; this.confirmed = false;
        if (!this.busy && ND.game?.state === 'results') ND.ui.results(ND.game.result);
        if (!this.busy && ND.game?.state === 'crashed') ND.ui.crashOffer();
      }
    } catch { /* Request callbacks remain authoritative. */ }
  },
  available() {
    const s = ND.sdk;
    return s.enabled && !this.disabled && !s.api.game?.isOfflineMode &&
      typeof s.api.ad?.requestAd === 'function';
  },
  canReward() {
    return this.available() && this.confirmed && !this.busy &&
      performance.now() - this.lastAd >= this.rewardInterval;
  },
  canOfferReward(g) {
    return !g.reviveOffered && g.elapsed >= 30 && g.result.reward > 0 && this.canReward();
  },
  lock(on) {
    this.busy = on;
    ND.input.clear();
    const screen = ND.ui.screen, hud = ND.ui.hudEl;
    screen.inert = on; hud.inert = on;
    document.getElementById('adWait').hidden = !on;
    if (on) document.getElementById('adWaitText').textContent = 'Checking advertisement availability…';
  },
  request(type) {
    if (!this.available() || this.busy || (type === 'rewarded' && !this.canReward())) return Promise.resolve(false);
    this.lock(true);
    return new Promise(resolve => {
      let settled = false, started = false, timer;
      const done = (ok, error) => {
        if (settled) return;
        settled = true; clearTimeout(timer);
        const code = error?.code;
        if (['adsDisabled','adsDisabledBasicLaunch','adblock','timeout'].includes(code)) {
          this.disabled = true; this.confirmed = false;
        }
        // Do not grant a reward for an error or a callback without a started ad.
        if (ok && started) { this.confirmed = true; this.lastAd = performance.now(); }
        else if (started) this.lastAd = performance.now();
        ND.audio.adMute = false; ND.audio.sync(); this.lock(false);
        resolve(ok && started);
      };
      const timeout = () => done(false, {code:'timeout'});
      timer = setTimeout(timeout, 20000);
      try {
        const pending = ND.sdk.ad(type, {
          adStarted: () => {
            if (settled || started) return;
            started = true; clearTimeout(timer); timer = setTimeout(timeout, 180000);
            ND.audio.adMute = true; ND.audio.sync();
            document.getElementById('adWaitText').textContent = 'Advertisement in progress…';
          },
          adFinished: () => done(true),
          adError: error => done(false, error)
        });
        if (pending?.catch) pending.catch(error => done(false, error));
      } catch (error) { done(false, error); }
    });
  },
  async nextRace(next) {
    if (this.busy) return;
    const g = ND.game;
    // Never interrupt a race, request on navigation, or chain with a reward offer.
    if (g.state === 'results' && !g.transitionConsumed && !g.reviveOffered && !g.rewardOffered && g.elapsed >= 30) {
      g.transitionConsumed = true;
      await this.request('midgame'); // SDK enforces midroll cooldown.
    }
    next();
  },
  async doubleReward() {
    const g = ND.game, r = g.result;
    if (g.state !== 'results' || !g.rewardOffered || !r || r.doubled || r.reward <= 0 || this.busy) return;
    if (!this.canReward()) { g.rewardOffered = false; ND.ui.results(r); ND.ui.toast('AD UNAVAILABLE • ORIGINAL REWARD KEPT'); return; }
    const base = r.reward;
    if (await this.request('rewarded')) {
      if (g.state !== 'results' || g.result !== r || r.doubled) return;
      r.doubled = true;
      ND.data.coins += base; ND.data.stats.earned += base; r.reward += base;
      ND.checkAchievements(); ND.save(); ND.ui.results(r);
      ND.ui.toast(`DOUBLE REWARD • +${base} COINS`);
    } else {
      g.rewardOffered = false; // one request per result, no dead button
      g.transitionConsumed = true;
      ND.ui.results(r); ND.ui.toast('AD UNAVAILABLE • ORIGINAL REWARD KEPT');
    }
  },
  offerRevive(g) {
    if (g.mode !== 'endless' || g.elapsed < 30 || g.reviveOffered || this.reviveSeen || !this.canReward()) return false;
    this.reviveSeen = true; g.reviveOffered = true; g.state = 'crashed';
    ND.input.clear(); ND.sdk.stop(); ND.audio.setActive(false); ND.ui.crashOffer();
    return true;
  },
  async reviveAd() {
    const g = ND.game;
    if (g.state !== 'crashed' || !g.reviveOffered || this.busy) return;
    if (!this.canReward()) { ND.ui.crashOffer(); ND.ui.toast('AD UNAVAILABLE • FINISH OR USE COINS'); return; }
    if (await this.request('rewarded')) this.revive(g);
    else { this.confirmed = false; ND.ui.crashOffer(); ND.ui.toast('AD UNAVAILABLE • FINISH OR USE COINS'); }
  },
  reviveCoins() {
    const g = ND.game;
    if (this.busy || g.state !== 'crashed' || !g.reviveOffered || ND.data.coins < this.reviveCost) return;
    ND.data.coins -= this.reviveCost; ND.save(); this.revive(g);
  },
  revive(g) {
    if (g.state !== 'crashed') return;
    g.p.health = 50; g.p.inv = 3; g.p.speed = Math.max(85, g.p.speed);
    g.p.x = 0; g.p.vx = 0; g.p.slip = 0; g.p.boost = false; g.stall = 0;
    g.traffic.items.forEach(o => { if (o.active && o.z < 650) o.active = false; });
    g.traffic.wait = Math.max(g.traffic.wait, 2);
    g.state = 'paused'; g.resume(); g.say('RECOVERED • KEEP DRIVING', 2);
    if (document.hidden) g.pause(true);
  }
};
