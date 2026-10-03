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
        next: (res) => { 
            this.experiences = res as any[]; 
            this.checkLoading(); 
            this.cdr.detectChanges(); 
            
            // 🚀 Force AOS refresh so new items appear
            setTimeout(() => {
                if ((window as any).AOS) (window as any).AOS.refresh();
            }, 500);
        },
        error: () => { this.checkLoading(); }
    });
  }

  private checkLoading() {
    // Wait for all critical data to be present
    if (this.about !== null && this.profile !== null && this.experiences.length > 0) {
        this.loading = false;
        this.cdr.detectChanges();
    }
  }

  getImgUrl(path: string): string {
    if (!path) return '';
    
    // Normalize path
    let p = path;
    // Strip fragment for the actual URL request
    const cleanPath = p.split('#')[0];
    if (cleanPath.startsWith('uploads/')) p = '/' + cleanPath;
    else p = cleanPath;
    
    if (p.startsWith('/uploads')) {
        const fullUrl = this.api.BASE_URL + p;
        return `${fullUrl}?t=${this.cacheBust}`;
    }
    return p;
  }

  getRotation(path: string): string {
    if (!path) return 'none';
    if (path.includes('#rot90')) return 'rotate(90deg)';
    if (path.includes('#rot180')) return 'rotate(180deg)';
    if (path.includes('#rot270')) return 'rotate(270deg)';
    return 'none';
  }
}
