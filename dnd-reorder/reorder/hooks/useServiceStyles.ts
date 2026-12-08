import { REORDER_STYLES, STYLE_ELEMENT_ID } from '../consts/styles.consts';

/** Injects the package's CSS once per page. Runs during render, so the first drag already has its styles. */
export const useServiceStyles = () => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  if (typeof document === 'undefined' || document.getElementById(STYLE_ELEMENT_ID)) return;
  const styleElement = document.createElement('style');
  styleElement.id = STYLE_ELEMENT_ID;
  styleElement.textContent = REORDER_STYLES;
  document.head.appendChild(styleElement);
};
