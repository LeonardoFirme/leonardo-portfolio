import { Injectable, NgZone, inject } from '@angular/core';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Injectable({
  providedIn: 'root'
})
export class ScrollService {
  private readonly zone = inject(NgZone);
  private lenis: Lenis | null = null;

  private readonly tick = (time: number): void => {
    this.lenis?.raf(time * 1000);
  };

  initialize(): void {
    if (this.lenis) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.lenis = new Lenis({
        duration: 1.2,
        lerp: 0.08,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
        touchMultiplier: 1,
        infinite: false,
        autoRaf: false,
        anchors: false,
        easing: (t: number): number =>
          Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });

      this.lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add(this.tick);
      gsap.ticker.lagSmoothing(0);

      ScrollTrigger.refresh();
    });
  }

  scrollTo(target: string | number | HTMLElement): void {
    if (this.lenis) {
      this.lenis.scrollTo(target, {
        offset: typeof target === 'number' ? 0 : -(document.querySelector('.header')?.getBoundingClientRect().height ?? 0) - 24,
        duration: 1.4
      });

      return;
    }

    if (typeof target === 'number') {
      window.scrollTo({
        top: target,
        behavior: 'instant'
      });

      return;
    }

    const element = typeof target === 'string'
      ? document.querySelector(target)
      : target;

    element?.scrollIntoView({
      behavior: 'instant',
      block: 'start'
    });
  }

  stop(): void {
    this.lenis?.stop();
  }

  start(): void {
    this.lenis?.start();
  }

  destroy(): void {
    gsap.ticker.remove(this.tick);

    this.lenis?.destroy();
    this.lenis = null;
  }
}