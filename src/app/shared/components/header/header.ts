import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { Component, HostListener } from '@angular/core';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header {
  menuOpen: boolean = false;
  isSticky: boolean = false;
  isAboutPage: boolean = false;

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isAboutPage = event.urlAfterRedirects.includes('/about');
    });
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isSticky = window.pageYOffset > 50;
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }
}