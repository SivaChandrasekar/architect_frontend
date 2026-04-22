import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { ContactService } from '../../core/services/contact.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe, RouterLink],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements OnInit {
  homeData: any[] = [];
  projects: any[] = [];
  feedbacks: any[] = [];
  videos: any[] = [];
  location: any = null;

  heroSection: any;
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
  }

  processHomeData(res: any[]) {
    if (!Array.isArray(res) || res.length === 0) {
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

    // Strategy: Priority lookup for section types
    this.heroSection = this.homeData.find(x => ['Hero', 'top', 'hero'].includes(x.section_type)) || this.homeData[0];
    this.featureSection = this.homeData.find(x => ['Feature', 'middle', 'feature'].includes(x.section_type)) || this.homeData[1];
    this.lowSection = this.homeData.find(x => ['low', 'bottom', 'Low'].includes(x.section_type)) || this.homeData[2];
    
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
        } catch (e) {}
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
        } catch (e) {}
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
        } catch (e) {}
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
    const query = addressStr || "AJ cycle Mart, 14a, Konditholu Main St, Kamarajar Salai, Madurai, Tamil Nadu 625009, India";
    
    loc.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${loc.zoom || 15}&output=embed`;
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
    this.cdr.detectChanges();
  }

  closeFullScreen() {
    this.isFullScreen = false;
    this.fullScreenVideo = null;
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