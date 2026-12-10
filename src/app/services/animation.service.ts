import { Injectable } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  initialize(container: HTMLElement): () => void {
    const media = gsap.matchMedia();

    media.add(
      {
        desktop: '(min-width: 1025px)',
        mobile: '(max-width: 1024px)',
        motion: '(prefers-reduced-motion: no-preference)',
        pointer: '(hover: hover) and (pointer: fine)'
      },
      context => {
        const conditions = context.conditions ?? {};
        const select = gsap.utils.selector(container);
        const cleanup: Array<() => void> = [];

        this.initializeNavigation(container, cleanup);

        if (!conditions['motion']) {
          return () => cleanup.forEach(dispose => dispose());
        }

        this.initializeEntrance(select);
        this.initializeSections(select);
        this.initializeTechnologies(select);
        this.initializeTerminal(select);
        this.initializeContact(select);

        if (conditions['desktop']) {
          this.initializeParallax(select);
        }

        if (conditions['pointer']) {
          this.initializeTilt(select, cleanup);
          this.initializeMagneticButtons(select, cleanup);
          this.initializeSpotlight(select, cleanup);
          this.initializeAmbientLighting(select, cleanup);
        }

        ScrollTrigger.refresh();

        return () => {
          cleanup.forEach(dispose => dispose());
        };
      }
    );

    return () => media.revert();
  }

  private initializeEntrance(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    const timeline = gsap.timeline({
      defaults: {
        ease: 'power4.out'
      }
    });

    timeline
      .fromTo(
        select('.navbar > .brand, .nav-links, .nav-actions > .theme-toggle, .nav-contact'),
        {
          y: -100,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          clearProps: 'transform,opacity'
        }
      )
      .fromTo(
        select('.hero-coordinate'),
        {
          opacity: 0
        },
        {
          opacity: 1,
          duration: 0.8,
          clearProps: 'opacity'
        },
        '-=0.6'
      )
      .fromTo(
        select('.availability, .hero-eyebrow'),
        {
          y: 20,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          clearProps: 'transform,opacity'
        },
        '-=0.6'
      )
      .fromTo(
        select('.hero-title-line'),
        {
          y: 100,
          opacity: 0,
          clipPath: 'inset(100% 0% 0% 0%)'
        },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          stagger: 0.15,
          clearProps: 'transform,opacity,clipPath'
        },
        '-=0.5'
      )
      .fromTo(
        select('.hero-visual'),
        {
          x: 80,
          scale: 0.88,
          opacity: 0,
          rotationY: -20,
          transformPerspective: 1400
        },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          rotationY: 0,
          duration: 1.8,
          ease: 'expo.out',
          clearProps: 'transform,opacity'
        },
        '-=1.5'
      )
      .fromTo(
        select('.hero-introduction, .hero-actions'),
        {
          y: 35,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.15,
          clearProps: 'transform,opacity'
        },
        '-=1.1'
      )
      .fromTo(
        select('.floating-card'),
        {
          opacity: 0
        },
        {
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          clearProps: 'opacity'
        },
        '-=0.7'
      )
      .fromTo(
        select('.hero-bottom'),
        {
          opacity: 0
        },
        {
          opacity: 1,
          duration: 0.8,
          clearProps: 'opacity'
        },
        '-=0.6'
      );
  }

  private initializeSections(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    select('.section-heading').forEach(element => {
      const children = Array.from(element.children);

      gsap.fromTo(
        children,
        {
          y: 60,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.15,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    select('.about-grid').forEach(element => {
      const cards = Array.from(element.children);

      gsap.fromTo(
        cards,
        {
          y: 70,
          opacity: 0,
          scale: 0.96
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            once: true
          }
        }
      );
    });

    select('.projects-placeholder').forEach(element => {
      gsap.fromTo(
        element,
        {
          y: 60,
          opacity: 0,
          scale: 0.97
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.2,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            once: true
          }
        }
      );
    });
  }

  private initializeTechnologies(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    select('.technologies-grid').forEach(element => {
      const cards = Array.from(element.children);

      gsap.fromTo(
        cards,
        {
          y: 60,
          opacity: 0,
          scale: 0.92,
          rotationX: -8,
          transformPerspective: 1000
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          rotationX: 0,
          duration: 0.9,
          stagger: {
            each: 0.08,
            from: 'start'
          },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            once: true
          }
        }
      );
    });
  }

  private initializeTerminal(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    select('.terminal-card').forEach(element => {
      const lines = element.querySelectorAll(
        '.code-line, .terminal-command'
      );

      gsap.fromTo(
        lines,
        {
          x: -12,
          opacity: 0
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 75%',
            once: true
          }
        }
      );
    });
  }

  private initializeContact(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    select('.contact-card').forEach(element => {
      const content = element.querySelectorAll(
        '.section-index, .contact-title, p, .contact-actions, .contact-availability'
      );

      gsap.fromTo(
        content,
        {
          y: 45,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            once: true
          }
        }
      );
    });
  }

  private initializeParallax(
    select: ReturnType<typeof gsap.utils.selector>
  ): void {
    const hero = select('.hero')[0];
    const visual = select('.profile-card')[0];

    if (!hero || !visual) return;

    gsap.to(visual, {
      y: 70,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5
      }
    });
  }

  private initializeTilt(
    select: ReturnType<typeof gsap.utils.selector>,
    cleanup: Array<() => void>
  ): void {
    select('.profile-card').forEach(element => {
      const card = element as HTMLElement;

      gsap.set(card, {
        transformPerspective: 1400,
        transformStyle: 'preserve-3d'
      });

      const rotateX = gsap.quickTo(card, 'rotationX', {
        duration: 0.65,
        ease: 'power3.out'
      });

      const rotateY = gsap.quickTo(card, 'rotationY', {
        duration: 0.65,
        ease: 'power3.out'
      });

      const move = (event: PointerEvent): void => {
        if (event.pointerType !== 'mouse') return;

        const rect = card.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        rotateX(-y * 14);
        rotateY(x * 14);
      };

      const reset = (): void => {
        rotateX(0);
        rotateY(0);
      };

      card.addEventListener('pointermove', move, {
        passive: true
      });

      card.addEventListener('pointerleave', reset);

      cleanup.push(() => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerleave', reset);

        rotateX.tween.kill();
        rotateY.tween.kill();
      });
    });
  }

  private initializeMagneticButtons(
    select: ReturnType<typeof gsap.utils.selector>,
    cleanup: Array<() => void>
  ): void {
    select('.magnetic-button, .nav-contact, .theme-toggle')
      .forEach(element => {
        const button = element as HTMLElement;

        const xTo = gsap.quickTo(button, 'x', {
          duration: 0.45,
          ease: 'power3.out'
        });

        const yTo = gsap.quickTo(button, 'y', {
          duration: 0.45,
          ease: 'power3.out'
        });

        const move = (event: PointerEvent): void => {
          if (event.pointerType !== 'mouse') return;

          const rect = button.getBoundingClientRect();

          const x = event.clientX - rect.left - rect.width / 2;
          const y = event.clientY - rect.top - rect.height / 2;

          xTo(x * 0.18);
          yTo(y * 0.22);
        };

        const reset = (): void => {
          xTo(0);
          yTo(0);
        };

        button.addEventListener('pointermove', move, {
          passive: true
        });

        button.addEventListener('pointerleave', reset);

        cleanup.push(() => {
          button.removeEventListener('pointermove', move);
          button.removeEventListener('pointerleave', reset);

          xTo.tween.kill();
          yTo.tween.kill();
        });
      });
  }

  private initializeSpotlight(
    select: ReturnType<typeof gsap.utils.selector>,
    cleanup: Array<() => void>
  ): void {
    select('.bento-card, .technology-card, .contact-card')
      .forEach(element => {
        const card = element as HTMLElement;

        const spotlight = document.createElement('div');

        spotlight.setAttribute('aria-hidden', 'true');

        Object.assign(spotlight.style, {
          position: 'absolute',
          inset: '0',
          zIndex: '0',
          borderRadius: 'inherit',
          pointerEvents: 'none',
          opacity: '0',
          background: `
            radial-gradient(
              420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
              rgba(var(--primary-rgb), 0.13),
              transparent 70%
            )
          `
        });

        card.appendChild(spotlight);

        const opacityTo = gsap.quickTo(spotlight, 'opacity', {
          duration: 0.45,
          ease: 'power2.out'
        });

        const move = (event: PointerEvent): void => {
          if (event.pointerType !== 'mouse') return;

          const rect = card.getBoundingClientRect();

          spotlight.style.setProperty(
            '--mouse-x',
            `${event.clientX - rect.left}px`
          );

          spotlight.style.setProperty(
            '--mouse-y',
            `${event.clientY - rect.top}px`
          );

          opacityTo(1);
        };

        const reset = (): void => {
          opacityTo(0);
        };

        card.addEventListener('pointermove', move, {
          passive: true
        });

        card.addEventListener('pointerleave', reset);

        cleanup.push(() => {
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', reset);

          opacityTo.tween.kill();
          spotlight.remove();
        });
      });
  }

  private initializeAmbientLighting(
    select: ReturnType<typeof gsap.utils.selector>,
    cleanup: Array<() => void>
  ): void {
    const orb = select('.orb-primary')[0];

    if (!orb) return;

    gsap.set(orb, {
      top: 0,
      left: 0,
      right: 'auto',
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth * 0.75,
      y: window.innerHeight * 0.25
    });

    const xTo = gsap.quickTo(orb, 'x', {
      duration: 2.5,
      ease: 'power3.out'
    });

    const yTo = gsap.quickTo(orb, 'y', {
      duration: 2.5,
      ease: 'power3.out'
    });

    const move = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') return;

      xTo(event.clientX);
      yTo(event.clientY);
    };

    const reset = (): void => {
      xTo(window.innerWidth * 0.75);
      yTo(window.innerHeight * 0.25);
    };

    window.addEventListener('pointermove', move, {
      passive: true
    });

    window.addEventListener('blur', reset);

    cleanup.push(() => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', reset);

      xTo.tween.kill();
      yTo.tween.kill();
    });
  }

  private initializeNavigation(
    container: HTMLElement,
    cleanup: Array<() => void>
  ): void {
    const links = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('.nav-links a, .mobile-nav-link, .nav-contact')
    );

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>('main section[id]')
    );

    if (!links.length || !sections.length) return;

    let frameId = 0;

    const update = (): void => {
      frameId = 0;

      const offset = window.innerHeight * 0.35;

      let activeSection = sections[0].id;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) {
          activeSection = section.id;
        }
      }

      for (const link of links) {
        const active =
          link.getAttribute('href') === `#${activeSection}`;

        if (active) {
          link.setAttribute('aria-current', 'location');
          link.style.color = 'var(--primary)';
        } else {
          link.removeAttribute('aria-current');
          link.style.removeProperty('color');
        }
      }
    };

    const schedule = (): void => {
      if (frameId) return;

      frameId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, {
      passive: true
    });

    window.addEventListener('resize', schedule, {
      passive: true
    });

    update();

    cleanup.push(() => {
      cancelAnimationFrame(frameId);

      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);

      links.forEach(link => {
        link.removeAttribute('aria-current');
        link.style.removeProperty('color');
      });
    });
  }
}