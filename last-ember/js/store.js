// Where the save lives: in the player's arcade profile when the game runs inside the Wilderland Arcade, otherwise in this browser.
const KEY = 'last-ember-1', arcade = (() => { try { return parent !== window && parent.WLEmber && parent.WLEmber.bridge || null; } catch { return null; } })();
export const store = { arcade,
  load() { try { return arcade ? arcade.load() : JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  save(o) { try { arcade ? arcade.save(o) : localStorage.setItem(KEY, JSON.stringify(o)); } catch { } },
  // the save that an import or a new game replaced, kept on this device for each player, so it can come back
  who: () => { try { return arcade && arcade.who ? arcade.who() : 'page'; } catch { return 'page'; } },
  keep(o) { try { localStorage.setItem(KEY + '-before:' + this.who(), JSON.stringify(o)); } catch { } }, kept() { try { return JSON.parse(localStorage.getItem(KEY + '-before:' + this.who())); } catch { return null; } } };
