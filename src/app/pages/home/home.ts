import { CommonModule } from '@angular/common';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe],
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

  constructor(
    private api: ApiConfig,
    private data: DataService
  ) {}

  ngOnInit(): void {
    this.loadHome();
    this.loadProjects();
    this.loadFeedbacks();
    this.loadLocation();
  }

  loadHome() {
    this.data.get(this.api.HOME).subscribe((res: any) => {
      this.homeData = res;
      this.heroSection = this.homeData.find(x => x.section_type === 'Hero' || x.section_type === 'top');
      this.featureSection = this.homeData.find(x => x.section_type === 'Feature' || x.section_type === 'middle');
    });
  }

  loadProjects() {
    this.data.get(this.api.PROJECT).subscribe((res: any) => {
      this.projects = res.slice(0, 4); // Show only top 4 on home
    });
  }

  loadFeedbacks() {
    this.data.get(this.api.FEEDBACK).subscribe((res: any) => {
      this.feedbacks = res;
    });
  }

  loadLocation() {
    this.data.get(this.api.LOCATION).subscribe((res: any) => {
      this.location = Array.isArray(res) ? res[0] : res;
    });
  }
}