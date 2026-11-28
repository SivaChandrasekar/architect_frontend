import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { LocalDataService } from '../../core/services/local-data.service';
import { ContactService } from '../../core/services/contact.service';

import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('400ms ease-out', style({ opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0 }))
      ])
    ])
  ]
})
export class Home implements OnInit {
  homeData: any[] = [];
  projects: any[] = [];
  feedbacks: any[] = [];
  videos: any[] = [];
  location: any = null;

  heroSlides: any[] = [];
  currentHeroIndex: number = 0;
  heroInterval: any;

  // Feature & Low sections
  featureSection: any;
  lowSection: any;

  // Video Carousel & Full Screen Logic
  currentVideoIndex: number = 0;
  fullScreenVideo: any = null;
  isFullScreen: boolean = false;

  constructor(
    private localData: LocalDataService,
    private cdr: ChangeDetectorRef,
    public contactService: ContactService
  ) { }

  openContact() {
    this.contactService.open();
  }

  ngOnInit(): void {
    this.loadHome();
    this.loadProjects();
    this.loadFeedbacks();
    this.loadVideos();
    this.loadLocation();
    this.startHeroTimer();
  }

  ngOnDestroy(): void {
    this.stopHeroTimer();
  }

  startHeroTimer() {
    this.stopHeroTimer();
    this.heroInterval = setInterval(() => {
      this.nextHero();
    }, 5000);
  }

  stopHeroTimer() {
    if (this.heroInterval) clearInterval(this.heroInterval);
  }

  nextHero() {
    if (this.heroSlides.length > 0) {
      this.currentHeroIndex = (this.currentHeroIndex + 1) % this.heroSlides.length;
      this.cdr.detectChanges();
    }
  }

  prevHero() {
    if (this.heroSlides.length > 0) {
      this.currentHeroIndex = (this.currentHeroIndex - 1 + this.heroSlides.length) % this.heroSlides.length;
      this.cdr.detectChanges();
    }
  }

  processHomeData(res: any[]) {
    if (!Array.isArray(res)) {
      console.warn("Home Data is empty or invalid format.");
      return;
    }

    this.homeData = res;

    // Extract all Hero slides (Case-insensitive & trimmed)
    this.heroSlides = this.homeData.filter(x =>
      x.section_type && ['hero', 'top'].includes(x.section_type.toLowerCase().trim())
    );

    // Fallback if no hero sections found, but data exists
    if (this.heroSlides.length === 0 && this.homeData.length > 0) {
      const fallback = this.homeData.find(x => x.image_url) || this.homeData[0];
      this.heroSlides = [fallback];
    }

    this.featureSection = this.homeData.find(x => x.section_type && ['feature', 'middle'].includes(x.section_type.toLowerCase().trim())) || this.homeData[1];
    this.lowSection = this.homeData.find(x => x.section_type && ['low', 'bottom'].includes(x.section_type.toLowerCase().trim())) || this.homeData[2];

    this.cdr.detectChanges();
  }

  loadHome() {
    // 1. Instant hydration from cache
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_home_data');
      if (cached) {
        try {
          this.processHomeData(JSON.parse(cached));
        } catch (e) {
          console.error("Cache Parse Error:", e);
        }
      }
    }

    // 2. Load from local data service
    this.localData.getHomeSections().subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_home_data', JSON.stringify(res));
        }
        this.processHomeData(res);
      },
      error: (err: any) => {
        console.error("Home Data Load Failed:", err);
      }
    });
  }

  loadProjects() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_project_data');
      if (cached) {
        try {
          this.projects = JSON.parse(cached).slice(0, 4);
          this.cdr.detectChanges();
        } catch (e) { }
      }
    }

    this.localData.getProjects().subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_project_data', JSON.stringify(res));
          this.projects = res.slice(0, 4);
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error("Projects Load Failed:", err)
    });
  }

  loadFeedbacks() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_feedback_data');
      if (cached) {
        try {
          this.feedbacks = JSON.parse(cached);
          this.cdr.detectChanges();
        } catch (e) { }
      }
    }

    this.localData.getFeedbacks().subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_feedback_data', JSON.stringify(res));
          this.feedbacks = res;
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error("Feedbacks Load Failed:", err)
    });
  }

  loadLocation() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_location_data');
      if (cached) {
        try {
          const loc = JSON.parse(cached);
          this.processLocation(loc);
        } catch (e) { }
      }
    }

    this.localData.getLocation().subscribe({
      next: (res: any) => {
        const finalLoc = Array.isArray(res) ? res[0] : res;
        if (finalLoc) {
          if (typeof window !== 'undefined') localStorage.setItem('sj_location_data', JSON.stringify(finalLoc));
          this.processLocation(finalLoc);
        }
      },
      error: (err) => {
        console.error("Location Load Failed:", err);
      }
    });
  }

  private processLocation(loc: any) {
    if (!loc) return;
    const studioName = loc.name || 'SJ ARCHITECTS & BUILDERS';

    if (studioName.toUpperCase().includes('SJ ARCHITECTS')) {
      loc.mapUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3930.208628256384!2d78.13917190000001!3d9.916575199999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00c5a15568a8c5%3A0x773b56971f4a6741!2sSJ%20Architects%20and%20Builders!5e0!3m2!1sen!2sin!4v1777028062362!5m2!1sen!2sin";
    } else {
      const addressStr = `${loc.address || ''} ${loc.city || ''} ${loc.postal_code || ''} ${loc.country || ''}`.trim();
      const lat = loc.lat || 0;
      const lng = loc.lng || 0;
      let query = '';
      if (lat && lng) {
        query = `${lat},${lng} (${studioName})`;
      } else {
        query = `${studioName}, ${addressStr}`;
      }
      loc.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=18&output=embed`;
    }

    this.location = loc;
    this.cdr.detectChanges();
  }

  loadVideos() {
    this.localData.getVideos().subscribe({
      next: (res: any) => {
        if (!Array.isArray(res)) return;
        this.videos = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Videos Load Failed:", err)
    });
  }

  // Carousel Navigation
  nextVideo() {
    this.currentVideoIndex = (this.currentVideoIndex + 1) % this.videos.length;
    this.cdr.detectChanges();
  }

  prevVideo() {
    this.currentVideoIndex = (this.currentVideoIndex - 1 + this.videos.length) % this.videos.length;
    this.cdr.detectChanges();
  }

  // Full Screen Mobile Player Logic
  openFullScreen(video: any) {
    this.fullScreenVideo = video;
    this.isFullScreen = true;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
    this.cdr.detectChanges();
  }

  closeFullScreen() {
    this.isFullScreen = false;
    this.fullScreenVideo = null;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'auto';
    }
    this.cdr.detectChanges();
  }

  toggleVideo(video: HTMLVideoElement) {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
    this.cdr.detectChanges();
  }
}
