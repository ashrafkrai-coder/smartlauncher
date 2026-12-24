/* Natural touch interaction for the Dock.
   Do not call openApp from pointerup: a valid tap uses the native click,
   preserving normal link popups and keyboard accessibility. Native scrolling
   stays enabled. A moved/cancelled touch blocks its residual click only. */
(function(root,factory){
  const attach = factory();
  if (typeof module === 'object' && module.exports) module.exports = attach;
  else root.attachTouchDock = attach;
})(typeof window !== 'undefined' ? window : globalThis, function(){
  'use strict';
  return function attachTouchDock(dock, { now = () => Date.now(), threshold = 10 } = {}){
    let active = null, suppressUntil = 0;
    const items = () => Array.from(dock.querySelectorAll('.dock-item'));
    function clear() {
      dock.classList.remove('touch-gesture');
      for (const item of items()) item.classList.remove('touch-active','touch-neighbor');
    }
    function cancel() {
      clear(); active = null; suppressUntil = now() + 800;
    }
    const distance = e => Math.hypot(e.clientX - active.x, e.clientY - active.y);
    const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';
    function start(e) {
      if (!isTouch(e)) { if (e.pointerType === 'mouse') suppressUntil = 0; return; }
      if (active) { cancel(); return; }
      if (e.isPrimary === false) { cancel(); return; }
      const item = e.target.closest('.dock-item');
      if (!item || !dock.contains(item)) return;
      suppressUntil = 0;
      clear();
      active = {id:e.pointerId, x:e.clientX, y:e.clientY, item};
      const list = items(), i = list.indexOf(item);
      // Remove any desktop hover transforms left by a previous mouse.
      for (const b of list) { b.style.transform = ''; b.style.zIndex = ''; }
      dock.classList.add('touch-gesture');
      item.classList.add('touch-active');
      if (list[i - 1]) list[i - 1].classList.add('touch-neighbor');
      if (list[i + 1]) list[i + 1].classList.add('touch-neighbor');
    }
    function move(e) {
      if (active && e.pointerId === active.id && distance(e) >= threshold) cancel();
    }
    function end(e) {
      if (!active || active.id !== e.pointerId) return;
      if (distance(e) >= threshold || !dock.contains(active.item)) { cancel(); return; }
      active = null; clear(); // only the subsequent native click opens the app
    }
    function interrupted(e) {
      if (active && active.id === e.pointerId) cancel();
    }
    function scroll() {
      if (active) cancel(); // native touch swipe / momentum
    }
    function guard(e) {
      // Keyboard activation has detail=0. Never block keyboard interaction.
      if (e.detail !== 0 && now() < suppressUntil) {
        e.preventDefault(); e.stopImmediatePropagation();
      }
    }
    dock.addEventListener('pointerdown',start,{passive:true});
    dock.addEventListener('pointermove',move,{passive:true});
    dock.addEventListener('pointerup',end,{passive:true});
    dock.addEventListener('pointercancel',interrupted,{passive:true});
    dock.addEventListener('lostpointercapture',interrupted,{passive:true});
    dock.addEventListener('scroll',scroll,{passive:true});
    dock.addEventListener('click',guard,true);
    return { reset: () => { active=null; suppressUntil=0; clear(); } };
  };
});
