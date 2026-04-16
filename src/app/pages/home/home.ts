import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { Component, OnInit } from '@angular/core';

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
  location: any;

  heroSection: any;
  featureSection: any;
  lowSection: any;

  constructor(
    private api: ApiConfig,
    private data: DataService
  ) { }

  ngOnInit(): void {
    this.loadHome();
    this.loadProjects();
    this.loadFeedbacks();
    this.loadLocation();
  }

  processHomeData(res: any[]) {
    this.homeData = res.map((item: any) => {
      // Create a shallow copy so we don't mutate the cached array permanently
      const newItem = { ...item };
      if (newItem.image_url && newItem.image_url.startsWith('/uploads')) {
        newItem.image_url = this.api.BASE_URL + newItem.image_url;
      }
      return newItem;
    });
    this.heroSection = this.homeData.find(x => x.section_type === 'Hero' || x.section_type === 'top') || this.homeData[0];
    this.featureSection = this.homeData.find(x => x.section_type === 'Feature' || x.section_type === 'middle') || this.homeData[1];
    this.lowSection = this.homeData.find(x => x.section_type === 'low') || this.homeData[2];
  }

  loadHome() {
    // 1. Instant 0ms Hydration from Cache! (Eliminates the blank delay on reload)
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_home_data');
      if (cached) this.processHomeData(JSON.parse(cached));
    }

    // 2. Background Sync
    this.data.get(this.api.HOME).subscribe({
      next: (res: any) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('sj_home_data', JSON.stringify(res));
        }
        this.processHomeData(res);
      },
      error: (err: any) => {
        console.error("API Fetch Failed:", err);
      }
    });
  }

  loadProjects() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_project_data');
      if (cached) this.projects = JSON.parse(cached).slice(0, 4);
    }
    
    this.data.get(this.api.PROJECT).subscribe((res: any) => {
      if (typeof window !== 'undefined') localStorage.setItem('sj_project_data', JSON.stringify(res));
      this.projects = res.slice(0, 4);
    });
  }

  loadFeedbacks() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_feedback_data');
      if (cached) this.feedbacks = JSON.parse(cached);
    }

    this.data.get(this.api.FEEDBACK).subscribe((res: any) => {
      if (typeof window !== 'undefined') localStorage.setItem('sj_feedback_data', JSON.stringify(res));
      this.feedbacks = res;
    });
  }

  loadLocation() {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('sj_location_data');
      if (cached) {
        this.location = JSON.parse(cached);
        const mapQuery = "AJ cycle Mart, 14a, Konditholu Main St, Kamarajar Salai, Madurai, Tamil Nadu 625009, India";
        this.location.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${this.location.zoom || 15}&output=embed`;
      }
    }

    this.data.get(this.api.LOCATION).subscribe((res: any) => {
      const finalLoc = Array.isArray(res) ? res[0] : res;
      if (typeof window !== 'undefined') localStorage.setItem('sj_location_data', JSON.stringify(finalLoc));
      this.location = finalLoc;
      
      const mapQuery = "AJ cycle Mart, 14a, Konditholu Main St, Kamarajar Salai, Madurai, Tamil Nadu 625009, India";
      this.location.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${finalLoc.zoom || 15}&output=embed`;
    });
  }
}