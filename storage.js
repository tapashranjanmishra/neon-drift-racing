'use strict';
window.ND={};
ND.cars=[['Street Phantom',0,215,29,1.00,1.00,100,'#00c9d8'],['Neon Viper',350,232,32,1.12,1.13,110,'#b075ff'],['Shadow GT',700,245,33,1.06,1.24,115,'#344b73'],['Thunder X',1150,260,37,.98,1.08,125,'#ffac38'],['Midnight Fury',1650,270,38,1.15,1.32,132,'#ec297b'],['Ghost R',2300,283,40,1.20,1.38,140,'#e6f6ff'],['Cyber Demon',3200,295,43,1.16,1.43,155,'#ff5252'],['Apex Legend',4400,310,46,1.28,1.52,170,'#e3d35e']];
ND.environments=['Neon City','Midnight Highway','Cyber Desert','Rainy Downtown'];
ND.achievements=[['First ignition','runs',1],['Night commuter','runs',5],['Road veteran','runs',20],['Coin hunter','earned',100],['Gold rush','earned',1000],['Tycoon','earned',5000],['Close call','near',1],['Risk taker','near',25],['Untouchable','near',100],['Sideways','drift',5],['Smoke artist','drift',60],['Drift master','drift',300],['Speed demon','speed',250],['Limit breaker','speed',300],['Five figures','score',10000],['Neon legend','score',50000],['Collector','owned',4],['Full garage','owned',8],['Mission pilot','missions',5],['Midnight champion','missions',20]];
ND.day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
ND.fresh=()=>({coins:200,owned:[0],car:0,custom:{},settings:{music:.35,sfx:.65,quality:'auto',touch:'auto'},records:{endless:[],time:[],drift:[]},mission:1,ach:[],stats:{runs:0,earned:0,near:0,drift:0,speed:0,score:0,owned:1,missions:0},daily:{day:'',login:'',progress:0,claimed:false},env:0});
ND.key='neon-drift-v1';
ND.clean=function(raw){let a=ND.fresh();if(!raw||typeof raw!=='object')return a;const num=(v,d=0,max=1e9)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,v)):d; a.coins=Math.floor(num(raw.coins,a.coins));a.owned=[...new Set([0,...(Array.isArray(raw.owned)?raw.owned.filter(x=>Number.isInteger(x)&&x>=0&&x<8):[])])];a.car=a.owned.includes(raw.car)?raw.car:0;a.env=Math.floor(num(raw.env,0,3));a.mission=Math.max(1,Math.floor(num(raw.mission,1,21)));for(const k of ['music','sfx'])a.settings[k]=num(raw.settings?.[k],a.settings[k],1);for(const [k,opts] of Object.entries({quality:['auto','high','low'],touch:['auto','on','off']}))if(opts.includes(raw.settings?.[k]))a.settings[k]=raw.settings[k];for(const k of Object.keys(a.stats))a.stats[k]=num(raw.stats?.[k],a.stats[k]);a.stats.owned=a.owned.length;a.stats.missions=a.mission-1;a.ach=Array.isArray(raw.ach)?raw.ach.filter(x=>Number.isInteger(x)&&x>=0&&x<20):[];for(const k in a.records)a.records[k]=(Array.isArray(raw.records?.[k])?raw.records[k]:[]).filter(x=>x&&Number.isFinite(x.score)&&x.score>=0).map(x=>({score:Math.floor(num(x.score)),date:String(x.date||'').slice(0,10)})).sort((x,y)=>y.score-x.score).slice(0,10);for(let i=0;i<8;i++){let c=raw.custom?.[i];if(c&&typeof c==='object')a.custom[i]={paint: /^#[0-9a-f]{6}$/i.test(c.paint)?c.paint:ND.cars[i][7],glow:['#00f5ff','#ff007f','#8b5cf6','#ffd700','#ffffff'].includes(c.glow)?c.glow:'#00f5ff',wheel:Math.floor(num(c.wheel,0,2)),upgrade:Math.floor(num(c.upgrade,0,3))}}let d=raw.daily;if(d&&typeof d==='object')a.daily={day:String(d.day||'').slice(0,10),login:String(d.login||'').slice(0,10),progress:num(d.progress),claimed:d.claimed===true};return a};
// Retain the v1.1 save key. SDK storage is authoritative when initialized.
ND.persistence = {
  backend: 'local',
  migrationKey: ND.key + ':sdk-migrated',
  migrationPending: false,
  lastSaved: null,
  parse(raw) {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid save');
    return ND.clean(data);
  },
  readLocal(key) { try { return localStorage.getItem(key); } catch { return null; } },
  markMigrated() {
    try { localStorage.setItem(this.migrationKey, '1'); } catch {}
    this.migrationPending = false;
  },
  load() {
    this.lastSaved = null;
    if (!ND.sdk.enabled) {
      this.backend = 'local';
      try { return this.parse(this.readLocal(ND.key)); } catch { return ND.fresh(); }
    }
    this.backend = 'sdk';
    try {
      const raw = ND.sdk.load(); // Read before any save or daily-reward mutation.
      if (raw !== null) {
        const data = this.parse(raw);
        this.lastSaved = JSON.stringify(data);
        this.markMigrated();
        return data;
      }
      // One-time migration of only our legacy key, and never over an SDK save.
      if (this.readLocal(this.migrationKey) !== '1') {
        const legacy = this.readLocal(ND.key);
        if (legacy !== null) {
          try {
            const data = this.parse(legacy);
            this.migrationPending = true;
            return data;
          } catch { /* A corrupt legacy save is not migrated. */ }
        }
      }
      this.migrationPending = true;
      return ND.fresh();
    } catch (error) {
      // Never overwrite an unreadable/unknown cloud save or mix account and guest saves.
      this.backend = 'session';
      console.warn('[Neon Drift] SDK save could not be read; progress is session-only.', error);
      return ND.fresh();
    }
  },
  save(data) {
    const serialized = JSON.stringify(data);
    if (this.backend === 'session' || serialized === this.lastSaved) return;
    try {
      if (this.backend === 'sdk') {
        ND.sdk.save(serialized);
        if (this.migrationPending) this.markMigrated();
      } else {
        localStorage.setItem(ND.key, serialized);
      }
      this.lastSaved = serialized;
    } catch (error) {
      // Keep live progress in memory and retry on the next normal save.
      console.warn('[Neon Drift] Progress could not be saved.', error);
    }
  }
};
ND.load = () => ND.persistence.load();
ND.save = () => ND.persistence.save(ND.data);
ND.custom=(i=ND.data.car)=>ND.data.custom[i]||(ND.data.custom[i]={paint:ND.cars[i][7],glow:'#00f5ff',wheel:0,upgrade:0});
ND.refreshDaily=()=>{let d=ND.data.daily,t=ND.day();if(d.day!==t){d.day=t;d.progress=0;d.claimed=false}if(d.login!==t){d.login=t;ND.data.coins+=75;ND.save();return true}return false};
ND.dailyGoal=()=>[10,20,15][Number(ND.day().slice(-2))%3];
ND.checkAchievements=()=>{let a=ND.data;for(let i=0;i<ND.achievements.length;i++){let [name,key,target]=ND.achievements[i];if(a.stats[key]>=target&&!a.ach.includes(i)){a.ach.push(i);a.coins+=35;ND.ui?.toast(`ACHIEVEMENT • ${name}  +35`);ND.audio?.fx('achievement')}}};
