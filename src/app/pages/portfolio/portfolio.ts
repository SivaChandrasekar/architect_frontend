import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class Portfolio implements OnInit {
  projects: any[] = [];
  feedbacks: any[] = [];

  constructor(
    private api: ApiConfig,
    private data: DataService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.loadFeedbacks();
  }

  loadProjects() {
    this.data.get(this.api.PROJECT).subscribe((res: any) => {
      this.projects = res;
    });
  }

  loadFeedbacks() {
    this.data.get(this.api.FEEDBACK).subscribe((res: any) => {
      this.feedbacks = res;
    });
  }
}
