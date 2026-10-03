import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';
import { ContactModalComponent } from './shared/components/contact-modal/contact-modal';
import { filter } from 'rxjs';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, Footer, CommonModule, ContactModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  animations: [
    trigger('fadeAnimation', [
      transition('* => *', [
        style({ 
          opacity: 0, 
          transform: 'translateY(40px) scale(0.97)',
          filter: 'blur(5px)'
        }),
        animate('0.9s cubic-bezier(0.23, 1, 0.32, 1)', style({ 
          opacity: 1, 
          transform: 'translateY(0) scale(1)',
          filter: 'blur(0)'
        }))
      ])
    ])
  ]
})
export class App implements OnInit {
  protected readonly title = signal('sj_architects');
  showNav = true;

  constructor(private router: Router) { }

  prepareRoute(outlet: RouterOutlet) {
    const url = this.router.url;
    if (url.includes('/dashboard') || url.includes('/login')) {
      return 'void';
    }
    return outlet && outlet.isActivated ? outlet.activatedRoute : '';
  }

  ngOnInit() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects;
      this.showNav = !(url.includes('/login') || url.includes('/dashboard'));

      // 🚀 Re-initialize AOS after navigation
      setTimeout(() => {
        if ((window as any).AOS) {
          (window as any).AOS.init({
            duration: 1000,
            once: true,
            easing: 'ease-out-cubic'
          });
          (window as any).AOS.refresh();
        }
      }, 300);
    });
  }
}
