import { useLayoutEffect } from 'react';

export function useStageLoader(ready, progress) {
  useLayoutEffect(() => {
    const loader = document.getElementById('stage-loader');
    if (!loader) return;

    if (progress !== undefined) {
      loader.querySelector('.stage-loader-fill').style.setProperty('--boot-progress', progress);
    }
    if (!ready) return;

    const onTransitionEnd = event => {
      if (event.target === loader && event.propertyName === 'opacity') loader.remove();
    };
    loader.addEventListener('transitionend', onTransitionEnd);
    loader.dataset.ready = 'true';
    const cleanupTimer = setTimeout(() => loader.remove(), 450);

    return () => {
      clearTimeout(cleanupTimer);
      loader.removeEventListener('transitionend', onTransitionEnd);
    };
  }, [ready, progress]);
}
