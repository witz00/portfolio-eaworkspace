import '../components/case/Lightbox.css';
import { useEffect } from 'react';

export function useLightbox() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const caseImages = document.querySelectorAll<HTMLImageElement>('.case-image-static-img');

    if (!caseImages.length) return;
    const MAX_SCALE = 5;
    const MIN_SCALE = 1;
    const ZOOM_STEP = 1.6;

    const lightbox = document.createElement('dialog');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Просмотр изображения');
    lightbox.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Закрыть просмотр">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>' +
      '</button>' +
      '<div class="lightbox-stage"><img class="lightbox-img" alt=""></div>' +
      '<p class="lightbox-hint">Колесо или двойной клик — масштаб, перетаскивание — сдвиг</p>';
    document.body.appendChild(lightbox);

    const stage = lightbox.querySelector<HTMLElement>('.lightbox-stage')!;
    const view = lightbox.querySelector<HTMLImageElement>('.lightbox-img')!;
    const closeBtn = lightbox.querySelector<HTMLElement>('.lightbox-close')!;

    let scale = 1;
    let x = 0;
    let y = 0;
    let opener: HTMLImageElement | null = null;
    // Пальцы и курсор ведём одним кодом: pointer-события покрывают и то и другое.
    const pointers = new Map<number, { x: number; y: number }>();
    let pinchStart = 0;
    let scaleStart = 1;
    let panFrom: { x: number; y: number } | null = null;

    const draw = () => {
      view.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
      lightbox.classList.toggle('is-zoomed', scale > 1.01);
    };

    // Сдвиг ограничен размером картинки: иначе её можно утащить за край экрана
    // и потерять из виду.
    const clamp = () => {
      if (scale <= 1) {
        x = 0;
        y = 0;
        return;
      }
      const limitX = Math.max(0, (view.offsetWidth * scale - stage.clientWidth) / 2);
      const limitY = Math.max(0, (view.offsetHeight * scale - stage.clientHeight) / 2);
      x = Math.min(limitX, Math.max(-limitX, x));
      y = Math.min(limitY, Math.max(-limitY, y));
    };

    // Масштаб растёт вокруг точки под курсором, а не вокруг центра: иначе
    // приближение уводит от места, на которое смотришь.
    const zoomAt = (nextScale: number, clientX: number, clientY: number) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
      const rect = view.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const ratio = next / scale;
      x = clientX - ratio * (clientX - cx) - (cx - x);
      y = clientY - ratio * (clientY - cy) - (cy - y);
      scale = next;
      clamp();
      draw();
    };

    const reset = () => {
      scale = 1;
      x = 0;
      y = 0;
      draw();
    };

    const open = (img: HTMLImageElement) => {
      opener = img;
      view.src = img.dataset.zoomSrc || img.currentSrc || img.src;
      view.classList.toggle('lightbox-img--large', Boolean(img.dataset.zoomSrc));
      view.alt = img.alt;
      reset();
      lightbox.showModal();
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };

    const close = () => lightbox.close();
    lightbox.addEventListener('close', () => {
      document.body.style.overflow = '';
      pointers.clear();
      pinchStart = 0;
      panFrom = null;
      lightbox.classList.remove('is-panning');
      if (opener) {
        opener.focus({ preventScroll: true });
        opener = null;
      }
    });

    caseImages.forEach((img) => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Открыть изображение: ' + img.alt);
      img.addEventListener('click', () => open(img), { signal });
      img.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open(img);
          }
        },
        { signal },
      );
    });

    closeBtn.addEventListener('click', close);

    view.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (scale > 1.01) reset();
      else zoomAt(2.5, e.clientX, e.clientY);
    });

    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoomAt(scale * (e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP), e.clientX, e.clientY);
      },
      { passive: false },
    );

    stage.addEventListener('pointerdown', (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        scaleStart = scale;
      } else if (scale > 1.01 && e.target === view) {
        panFrom = { x: e.clientX - x, y: e.clientY - y };
        lightbox.classList.add('is-panning');
        stage.setPointerCapture(e.pointerId);
      }
    });

    stage.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2 && pinchStart) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt(scaleStart * (dist / pinchStart), (a.x + b.x) / 2, (a.y + b.y) / 2);
        return;
      }

      if (panFrom) {
        x = e.clientX - panFrom.x;
        y = e.clientY - panFrom.y;
        clamp();
        draw();
      }
    });

    const endPointer = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (!pointers.size) {
        panFrom = null;
        lightbox.classList.remove('is-panning');
      }
    };

    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('lostpointercapture', endPointer);

    document.addEventListener(
      'keydown',
      (e) => {
        if (!lightbox.open) return;
        const bounds = stage.getBoundingClientRect();
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        if (e.key === '+' || e.key === '=') zoomAt(scale * ZOOM_STEP, centerX, centerY);
        if (e.key === '-') zoomAt(scale / ZOOM_STEP, centerX, centerY);
        if (e.key === '0') reset();
      },
      { signal },
    );

    window.addEventListener(
      'resize',
      () => {
        clamp();
        draw();
      },
      { signal },
    );
    return () => {
      controller.abort();
      lightbox.remove();
      document.body.style.overflow = '';
    };
  }, []);
}
