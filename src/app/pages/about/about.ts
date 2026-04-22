import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { ContactService } from '../../core/services/contact.service';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './about.html',
  styleUrls: ['./about.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.6s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class About implements OnInit {
  about: any = null;
  profile: any = null;
  experiences: any[] = [];
  loading = true;
  private cacheBust = new Date().getTime();

  constructor(
    public api: ApiConfig,
    private data: DataService,
    private cdr: ChangeDetectorRef,
    public contactService: ContactService
  ) {}

  openContact() {
    this.contactService.open();
  }

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    
    // Fetch About Data
    this.data.get(this.api.ABOUT).subscribe({
        next: (res) => { this.about = res; this.checkLoading(); },
        error: () => { this.checkLoading(); }
    });

    // Fetch Profile Data
    this.data.get(this.api.PROFILE).subscribe({
        next: (res) => { this.profile = res; this.checkLoading(); },
        error: () => { this.checkLoading(); }
    });

    // Fetch Experiences
    this.data.get(this.api.EXPERIENCES).subscribe({
        next: (res) => { this.experiences = res as any[]; this.checkLoading(); },
        error: () => { this.checkLoading(); }
    });
  }

  private checkLoading() {
    // Only stop loading if we have the primary 'about' data or if there's an error (handled by timeouts/errors)
    if (this.about !== null) {
        this.loading = false;
        this.cdr.detectChanges();
    }
  }

  getImgUrl(path: string): string {
    if (!path) return '';
    
    // Normalize path
    let p = path;
    if (p.startsWith('uploads/')) p = '/' + p;
    
    if (p.startsWith('/uploads')) {
        const fullUrl = this.api.BASE_URL + p;
        return `${fullUrl}?t=${this.cacheBust}`;
    }
    return p;
  }
}
