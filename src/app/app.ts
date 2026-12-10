import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  afterRenderEffect,
  inject
} from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { ProfileService } from './services/profile.service';
import { ThemeService } from './services/theme.service';
import { AnimationService } from './services/animation.service';
import { ScrollService } from './services/scroll.service';
import { WebglService } from './services/webgl.service';
import { CursorService } from './services/cursor.service';

import { MobileMenu } from './components/mobile-menu/mobile-menu';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    MobileMenu
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);

  private readonly profileService = inject(ProfileService);
  private readonly themeService = inject(ThemeService);
  private readonly animationService = inject(AnimationService);
  private readonly scrollService = inject(ScrollService);
  private readonly webglService = inject(WebglService);
  private readonly cursorService = inject(CursorService);

  protected readonly theme = this.themeService.theme;
  protected readonly isDark = this.themeService.isDark;

  protected readonly profile = toSignal(
    this.profileService.getProfile().pipe(
      catchError(() => of(null))
    ),
    {
      initialValue: undefined
    }
  );

  constructor() {
    afterRenderEffect({
      mixedReadWrite: onCleanup => {
        if (!this.profile()) return;

        const container: HTMLElement = this.elementRef.nativeElement;

        const webglContainer =
          container.querySelector<HTMLElement>('.webgl-container');

        this.zone.runOutsideAngular(() => {
          this.scrollService.initialize();

          if (webglContainer) {
            this.webglService.initialize(webglContainer);
          }

          this.cursorService.initialize();

          const disposeAnimations =
            this.animationService.initialize(container);

          onCleanup(() => {
            disposeAnimations();
            this.cursorService.destroy();
            this.scrollService.destroy();
            this.webglService.destroy();
          });
        });
      }
    });

    afterRenderEffect({
      mixedReadWrite: () => {
        const theme = this.theme();
        if (!this.profile()) return;

        this.zone.runOutsideAngular(() => {
          this.webglService.setTheme(theme);
        });
      }
    });
  }

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected navigateTo(
    event: MouseEvent,
    target: string
  ): void {
    event.preventDefault();

    this.zone.runOutsideAngular(() => {
      this.scrollService.scrollTo(target);
    });
  }

  protected scrollToTop(event: MouseEvent): void {
    event.preventDefault();

    this.zone.runOutsideAngular(() => {
      this.scrollService.scrollTo(0);
    });
  }

  protected onMobileMenuOpened(): void {
    this.zone.runOutsideAngular(() => {
      this.scrollService.stop();
    });
  }

  protected onMobileMenuClosed(): void {
    this.zone.runOutsideAngular(() => {
      this.scrollService.start();
    });
  }

  protected onMobileNavigation(target: string): void {
    this.zone.runOutsideAngular(() => {
      this.scrollService.start();
      this.scrollService.scrollTo(target);
    });
  }
}