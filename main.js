'use strict';
(async () => {
  await ND.sdk.init();
  ND.data = ND.load();
  ND.refreshDaily();
  ND.game = new ND.Game(document.getElementById('track'));
  ND.input.init();
  ND.ui.home();
  ND.save();
  ND.sdk.loadingStop();
  ND.ads.detectAdblock();
  document.addEventListener('contextmenu', e => {
    if (ND.game.state === 'playing') e.preventDefault();
  });
})();
