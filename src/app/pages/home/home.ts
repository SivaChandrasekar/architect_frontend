import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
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
    private api: ApiConfig,
    private data: DataService,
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

    this.homeData = res.map((item: any) => {
      const newItem = { ...item };
      if (newItem.image_url && newItem.image_url.startsWith('/uploads')) {
        newItem.image_url = this.api.BASE_URL + newItem.image_url;
      }
      return newItem;
    });

    // Extract all Hero slides (Case-insensitive & trimmed)
    this.heroSlides = this.homeData.filter(x =>
      x.section_type && ['hero', 'top'].includes(x.section_type.toLowerCase().trim())
    );

    // Fallback if no hero sections found, but data exists
    if (this.heroSlides.length === 0 && this.homeData.length > 0) {
      // If we can't find a "Hero" type, try to find ANY section with an image to show
      const fallback = this.homeData.find(x => x.image_url) || this.homeData[0];
      this.heroSlides = [fallback];
    }

    this.featureSection = this.homeData.find(x => x.section_type && ['feature', 'middle'].includes(x.section_type.toLowerCase().trim())) || this.homeData[1];
    this.lowSection = this.homeData.find(x => x.section_type && ['low', 'bottom'].includes(x.section_type.toLowerCase().trim())) || this.homeData[2];

    this.cdr.detectChanges();
  }

  loadHome() {
    // 1. Instant 0ms Hydration from Cache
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

    // 2. Background Sync
    this.data.get(this.api.HOME).subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_home_data', JSON.stringify(res));
        }
        this.processHomeData(res);
      },
      error: (err: any) => {
        console.error("Home Data Fetch Failed:", err);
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

    this.data.get(this.api.PROJECT).subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_project_data', JSON.stringify(res));
          this.projects = res.map((p: any) => ({
            ...p,
            cover_image: p.cover_image && p.cover_image.startsWith('/uploads') ? this.api.BASE_URL + p.cover_image : p.cover_image
          })).slice(0, 4);
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error("Projects Fetch Failed:", err)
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

    this.data.get(this.api.FEEDBACK).subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined' && res) {
          localStorage.setItem('sj_feedback_data', JSON.stringify(res));
          this.feedbacks = res;
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error("Feedbacks Fetch Failed:", err)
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

    this.data.get(this.api.LOCATION).subscribe({
      next: (res: any) => {
        const finalLoc = Array.isArray(res) ? res[0] : res;
        if (finalLoc) {
          if (typeof window !== 'undefined') localStorage.setItem('sj_location_data', JSON.stringify(finalLoc));
          this.processLocation(finalLoc);
        }
      },
      error: (err) => {
        console.error("Location Fetch Failed:", err);
      }
    });
  }

  private processLocation(loc: any) {
    if (!loc) return;
    const addressStr = `${loc.address || ''} ${loc.city || ''} ${loc.postal_code || ''} ${loc.country || ''}`.trim();

    // Use name + address for the query, but ensure coordinates are used for centering if available
    const studioName = loc.name || 'SJ ARCHITECTS & BUILDERS';
    const lat = loc.lat || loc.Lat || 0;
    const lng = loc.lng || loc.Lng || 0;

    if (studioName.toUpperCase().includes('SJ ARCHITECTS')) {
      // Use the absolute, exact Google Maps Embed pb= string for S.J Architects and Builders
      // This is the only 100% reliable way to force the exact Place Card to load without an API key
      loc.mapUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3930.208628256384!2d78.13917190000001!3d9.916575199999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00c5a15568a8c5%3A0x773b56971f4a6741!2sSJ%20Architects%20and%20Builders!5e0!3m2!1sen!2sin!4v1777028062362!5m2!1sen!2sin";
    } else {
      let query = '';
      if (lat && lng) {
        query = `${lat},${lng} (${studioName})`;
      } else {
        query = `${studioName}, ${addressStr}`;
      }
      loc.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=18&output=embed`;
    }

    // Ensure coordinates are visible for debugging
    loc.lat = lat;
    loc.lng = lng;

    this.location = loc;
    this.cdr.detectChanges();
  }

  loadVideos() {
    this.data.get(this.api.VIDEO).subscribe({
      next: (res: any) => {
        if (!Array.isArray(res)) return;
        this.videos = res.map((v: any) => {
          const newV = { ...v };
          if (newV.video_url && newV.video_url.startsWith('/uploads')) {
            newV.video_url = this.api.BASE_URL + newV.video_url;
          }
          return newV;
        });
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Videos Fetch Failed:", err)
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
