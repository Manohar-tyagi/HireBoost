export const fireMagicPolish = (clientX: number, clientY: number) => {
  window.dispatchEvent(new CustomEvent('hb:magic-polish', { detail: { x: clientX, y: clientY } }));
};