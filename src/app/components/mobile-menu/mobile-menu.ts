import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';

import gsap from 'gsap';

interface NavigationItem {
  readonly index: string;
  readonly label: string;
  readonly target: string;
}

@Component({
  selector: 'app-mobile-menu',
  standalone: true,
  templateUrl: './mobile-menu.html',
  styleUrl: './mobile-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MobileMenu {
  private readonly destroyRef = inject(DestroyRef);

  private readonly panel =
    viewChild.required<ElementRef<HTMLElement>>('panel');

  private readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  private readonly backdrop =
    viewChild.required<ElementRef<HTMLElement>>('backdrop');

  private timeline: gsap.core.Timeline | null = null;
  private previousOverflow: string | null = null;

  protected readonly isOpen = signal(false);
  protected readonly isVisible = signal(false);

  readonly name = input.required<string>();

  readonly navigation = output<string>();
  readonly opened = output<void>();
  readonly closed = output<void>();

  protected readonly items: readonly NavigationItem[] = [
    {
      index: '01',
      label: 'Início',
      target: '#home'
    },
    {
      index: '02',
      label: 'Sobre',
      target: '#about'
    },
    {
      index: '03',
      label: 'Tecnologias',
      target: '#technologies'
    },
    {
      index: '04',
      label: 'Projetos',
      target: '#projects'
    },
    {
      index: '05',
      label: 'Contato',
      target: '#contact'
    }
  ];

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.timeline?.kill();
      this.restoreScroll();
    });
  }

  protected toggle(): void {
    if (this.isOpen()) {
      this.close();
      return;
    }

    this.open();
  }

  protected open(): void {
    if (this.isOpen()) return;

    this.timeline?.kill();

    const panel = this.panel().nativeElement;
    const backdrop = this.backdrop().nativeElement;

    const links = panel.querySelectorAll('.mobile-nav-link');
    const footer = panel.querySelector('.mobile-menu-footer');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    this.isOpen.set(true);
    this.isVisible.set(true);

    this.lockScroll();
    this.opened.emit();

    if (reducedMotion) {
      gsap.set(backdrop, { visibility: 'visible', opacity: 1 });
      gsap.set(panel, { visibility: 'visible', x: 0, xPercent: 0 });
      gsap.set(links, { x: 0, opacity: 1 });
      if (footer) gsap.set(footer, { y: 0, opacity: 1 });
      requestAnimationFrame(() => {
        if (this.isOpen()) panel.querySelector<HTMLElement>('.mobile-nav-link')?.focus({ preventScroll: true });
      });
      return;
    }

    gsap.set([panel, backdrop], {
      visibility: 'visible'
    });

    this.timeline = gsap.timeline({
      defaults: {
        ease: 'power4.out'
      },
      onComplete: () => {
        panel
          .querySelector<HTMLElement>('.mobile-nav-link')
          ?.focus({ preventScroll: true });
      }
    });

    this.timeline
      .fromTo(
        backdrop,
        {
          opacity: 0
        },
        {
          opacity: 1,
          duration: reducedMotion ? 0 : 0.4
        }
      )
      .fromTo(
        panel,
        {
          x: 0,
          xPercent: 100
        },
        {
          xPercent: 0,
          duration: reducedMotion ? 0 : 0.75
        },
        reducedMotion ? 0 : '-=0.25'
      )
      .fromTo(
        links,
        {
          x: 45,
          opacity: 0
        },
        {
          x: 0,
          opacity: 1,
          duration: reducedMotion ? 0 : 0.65,
          stagger: reducedMotion ? 0 : 0.08
        },
        reducedMotion ? 0 : '-=0.4'
      );

    if (footer) {
      this.timeline.fromTo(
        footer,
        {
          y: 20,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: reducedMotion ? 0 : 0.5
        },
        reducedMotion ? 0 : '-=0.3'
      );
    }
  }

  protected close(
    target?: string,
    restoreFocus = true,
    immediate = false
  ): void {
    if (!this.isOpen()) return;

    this.timeline?.kill();
    this.isOpen.set(false);
    if (restoreFocus || target) this.trigger().nativeElement.focus({ preventScroll: true });

    const panel = this.panel().nativeElement;
    const backdrop = this.backdrop().nativeElement;

    const reducedMotion =
      immediate ||
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    const finish = (): void => {
        gsap.set([panel, backdrop], {
          visibility: 'hidden'
        });

        this.isVisible.set(false);
        this.restoreScroll();

        this.closed.emit();

        if (target) {
          this.navigation.emit(target);
        } else if (restoreFocus) {
          this.trigger().nativeElement.focus({
            preventScroll: true
          });
        }
    };

    if (reducedMotion) {
      gsap.set(panel, { x: 0, xPercent: 100 });
      gsap.set(backdrop, { opacity: 0 });
      finish();
      return;
    }

    this.timeline = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: finish
    });

    this.timeline
      .to(panel, {
        xPercent: 100,
        duration: reducedMotion ? 0 : 0.55
      })
      .to(
        backdrop,
        {
          opacity: 0,
          duration: reducedMotion ? 0 : 0.35
        },
        reducedMotion ? 0 : '-=0.25'
      );
  }

  protected navigate(
    event: MouseEvent,
    target: string
  ): void {
    event.preventDefault();

    this.close(target, false);
  }

  @HostListener('document:keydown', ['$event'])
  protected handleKeyboard(event: KeyboardEvent): void {
    if (!this.isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();

      this.close();

      return;
    }

    if (event.key !== 'Tab') return;

    const panel = this.panel().nativeElement;
    const trigger = this.trigger().nativeElement;

    const elements = [
      trigger,
      ...Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex="0"]'
        )
      )
    ];

    const first = elements[0];
    const last = elements[elements.length - 1];

    if (!first || !last) return;

    const active = document.activeElement;

    if (!elements.some(element => element === active)) {
      event.preventDefault();
      first.focus();

      return;
    }

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('window:resize')
  protected handleResize(): void {
    if (window.innerWidth > 800 && this.isOpen()) {
      this.close(undefined, false, true);
    }
  }

  private lockScroll(): void {
    if (this.previousOverflow !== null) return;

    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  private restoreScroll(): void {
    if (this.previousOverflow === null) return;

    document.body.style.overflow = this.previousOverflow;
    this.previousOverflow = null;
  }
}