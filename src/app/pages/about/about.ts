import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LocalDataService } from '../../core/services/local-data.service';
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

  constructor(
    private localData: LocalDataService,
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
    this.localData.getAbout().subscribe({
        next: (res) => { this.about = res; this.checkLoading(); },
        error: () => { this.checkLoading(); }
    });

    // Fetch Profile Data
    this.localData.getProfile().subscribe({
        next: (res) => { this.profile = res; this.checkLoading(); },
        error: () => { this.checkLoading(); }
    });

    // Fetch Experiences
    this.localData.getExperiences().subscribe({
        next: (res) => { 
            this.experiences = res as any[]; 
            this.checkLoading(); 
            this.cdr.detectChanges(); 
            
            // Force AOS refresh so new items appear
            setTimeout(() => {
                if ((window as any).AOS) (window as any).AOS.refresh();
            }, 500);
        },
        error: () => { this.checkLoading(); }
    });
  }

  private checkLoading() {
    if (this.about !== null && this.profile !== null && this.experiences.length > 0) {
        this.loading = false;
        this.cdr.detectChanges();
    }
  }

  getImgUrl(path: string): string {
    if (!path) return '';
    
    // For local assets, just return the path directly
    const cleanPath = path.split('#')[0];
    return cleanPath;
  }

  getRotation(path: string): string {
    if (!path) return 'none';
    if (path.includes('#rot90')) return 'rotate(90deg)';
    if (path.includes('#rot180')) return 'rotate(180deg)';
    if (path.includes('#rot270')) return 'rotate(270deg)';
    return 'none';
  }
}
