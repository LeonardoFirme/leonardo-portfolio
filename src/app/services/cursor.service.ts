import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, inject } from '@angular/core';
import gsap from 'gsap';

type CursorMode = 'default' | 'link' | 'project' | 'hidden';

@Injectable({
  providedIn: 'root'
})
export class CursorService {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);

  private cursor: HTMLDivElement | null = null;
  private follower: HTMLDivElement | null = null;
  private label: HTMLSpanElement | null = null;

  private mode: CursorMode = 'hidden';
  private cleanup: (() => void) | null = null;

  initialize(): void {
    this.destroy();

    const media = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    );

    const synchronize = (): void => {
      this.cleanup?.();
      this.cleanup = null;

      if (media.matches) {
        this.zone.runOutsideAngular(() => {
          this.cleanup = this.mount();
        });
      }
    };

    media.addEventListener('change', synchronize);

    synchronize();

    const dispose = (): void => {
      media.removeEventListener('change', synchronize);
      this.cleanup?.();
      this.cleanup = null;
    };

    this.disposeMedia = dispose;
  }

  private disposeMedia: (() => void) | null = null;

  private mount(): () => void {
    const cursor = this.document.createElement('div');
    const follower = this.document.createElement('div');
    const label = this.document.createElement('span');

    cursor.className = 'custom-cursor';
    follower.className = 'custom-cursor-follower';
    label.className = 'custom-cursor-label';

    cursor.setAttribute('aria-hidden', 'true');
    follower.setAttribute('aria-hidden', 'true');

    follower.appendChild(label);

    this.document.body.append(cursor, follower);
    this.document.body.classList.add('custom-cursor-enabled');

    this.cursor = cursor;
    this.follower = follower;
    this.label = label;

    gsap.set([cursor, follower], {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      x: -100,
      y: -100
    });

    const cursorX = gsap.quickTo(cursor, 'x', {
      duration: 0.12,
      ease: 'power3.out'
    });

    const cursorY = gsap.quickTo(cursor, 'y', {
      duration: 0.12,
      ease: 'power3.out'
    });

    const followerX = gsap.quickTo(follower, 'x', {
      duration: 0.45,
      ease: 'power3.out'
    });

    const followerY = gsap.quickTo(follower, 'y', {
      duration: 0.45,
      ease: 'power3.out'
    });

    const move = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        this.setMode('hidden');
        return;
      }

      cursorX(event.clientX);
      cursorY(event.clientY);

      followerX(event.clientX);
      followerY(event.clientY);

      const target = event.target;

      if (!(target instanceof Element)) {
        this.setMode('default');
        return;
      }

      if (
        target.closest(
          'input, textarea, select, iframe, [contenteditable="true"], [data-cursor="native"]'
        )
      ) {
        this.setMode('hidden');
        return;
      }

      const project = target.closest('[data-cursor="project"]');

      if (project) {
        this.setMode('project');
        return;
      }

      const interactive = target.closest(
        'a[href], button:not(:disabled), [role="button"], [data-cursor="link"]'
      );

      this.setMode(interactive ? 'link' : 'default');
    };

    const down = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') return;
      if (this.mode === 'hidden') return;

      gsap.to(follower, {
        scale: 0.8,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    };

    const up = (): void => {
      gsap.to(follower, {
        scale: 1,
        duration: 0.35,
        ease: 'back.out(2)',
        overwrite: 'auto'
      });
    };

    const hide = (): void => {
      this.setMode('hidden');
    };

    const visibility = (): void => {
      if (this.document.hidden) {
        hide();
      }
    };

    window.addEventListener('pointermove', move, {
      passive: true
    });

    window.addEventListener('pointerdown', down, {
      passive: true
    });

    window.addEventListener('pointerup', up, {
      passive: true
    });

    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', hide);

    this.document.documentElement.addEventListener(
      'pointerleave',
      hide
    );

    this.document.addEventListener(
      'visibilitychange',
      visibility
    );

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', hide);

      this.document.documentElement.removeEventListener(
        'pointerleave',
        hide
      );

      this.document.removeEventListener(
        'visibilitychange',
        visibility
      );

      cursorX.tween.kill();
      cursorY.tween.kill();
      followerX.tween.kill();
      followerY.tween.kill();

      gsap.killTweensOf([cursor, follower, label]);

      cursor.remove();
      follower.remove();

      this.document.body.classList.remove(
        'custom-cursor-enabled'
      );

      this.cursor = null;
      this.follower = null;
      this.label = null;
      this.mode = 'hidden';
    };
  }

  private setMode(mode: CursorMode): void {
    if (!this.cursor || !this.follower || !this.label) return;
    if (this.mode === mode) return;

    this.mode = mode;

    this.cursor.dataset['mode'] = mode;
    this.follower.dataset['mode'] = mode;

    switch (mode) {
      case 'hidden':
        gsap.to([this.cursor, this.follower], {
          opacity: 0,
          duration: 0.2,
          overwrite: 'auto'
        });

        break;

      case 'default':
        this.label.textContent = '';

        gsap.to(this.cursor, {
          width: 6,
          height: 6,
          opacity: 1,
          duration: 0.3,
          overwrite: 'auto'
        });

        gsap.to(this.follower, {
          width: 36,
          height: 36,
          opacity: 0.65,
          scale: 1,
          duration: 0.4,
          ease: 'power3.out',
          overwrite: 'auto'
        });

        break;

      case 'link':
        this.label.textContent = '↗';

        gsap.to(this.cursor, {
          opacity: 0,
          duration: 0.2,
          overwrite: 'auto'
        });

        gsap.to(this.follower, {
          width: 56,
          height: 56,
          opacity: 1,
          scale: 1,
          duration: 0.45,
          ease: 'back.out(1.7)',
          overwrite: 'auto'
        });

        break;

      case 'project':
        this.label.textContent = 'VIEW';

        gsap.to(this.cursor, {
          opacity: 0,
          duration: 0.2,
          overwrite: 'auto'
        });

        gsap.to(this.follower, {
          width: 96,
          height: 96,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'back.out(1.5)',
          overwrite: 'auto'
        });

        break;
    }
  }

  destroy(): void {
    this.disposeMedia?.();
    this.disposeMedia = null;

    this.cleanup?.();
    this.cleanup = null;
  }
}