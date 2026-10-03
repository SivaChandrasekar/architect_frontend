import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { ContactService } from '../../core/services/contact.service';

import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';

import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeUrlPipe],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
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
export class Portfolio implements OnInit, OnDestroy {
  projects: any[] = [];
  feedbacks: any[] = [];
  videos: any[] = [];
  
  activeFilter: 'architecture' | 'construction' = 'architecture';
  
  // Carousel State
  currentFeedbackIndex = 0;
  autoplayInterval: any;

  // Modal State
  selectedProject: any = null;
  currentImgIndex = 0;

  constructor(
    private api: ApiConfig,
    private data: DataService,
    private cdr: ChangeDetectorRef,
    public contactService: ContactService
  ) {}

  openContact() {
    this.contactService.open();
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadVideos();
    this.loadFeedbacks(); // 👈 Added this
    this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.clearAutoplay();
  }

  loadProjects() {
    this.data.get(this.api.PROJECT).subscribe((res: any) => {
      this.projects = res.map((p: any) => ({
        ...p,
        cover_image: p.cover_image && p.cover_image.startsWith('/uploads') ? this.api.BASE_URL + p.cover_image : p.cover_image,
        images: p.images ? p.images.map((img: string) => img.startsWith('/uploads') ? this.api.BASE_URL + img : img) : []
      }));
      this.cdr.detectChanges();
    });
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

  loadFeedbacks() {
    this.data.get(this.api.FEEDBACKS).subscribe({
      next: (res: any) => {
        this.feedbacks = res as any[];
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Feedbacks Fetch Failed:", err)
    });
  }

  get filteredProjects() {
    return this.projects.filter(p => !this.activeFilter || p.project_type === this.activeFilter);
  }

  setFilter(filter: 'architecture' | 'construction') {
    this.activeFilter = filter;
  }

  // Feedback Carousel Logic
  nextFeedback() {
    if (this.feedbacks.length) {
      this.currentFeedbackIndex = (this.currentFeedbackIndex + 1) % this.feedbacks.length;
      this.resetAutoplay();
    }
  }

  prevFeedback() {
    if (this.feedbacks.length) {
      this.currentFeedbackIndex = (this.currentFeedbackIndex - 1 + this.feedbacks.length) % this.feedbacks.length;
      this.resetAutoplay();
    }
  }

  startAutoplay() {
    this.autoplayInterval = setInterval(() => {
      this.nextFeedback();
    }, 30000); // 30 seconds
  }

  clearAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
    }
  }

  resetAutoplay() {
    this.clearAutoplay();
    this.startAutoplay();
    this.cdr.detectChanges();
  }

  // Video Logic
  toggleVideo(video: HTMLVideoElement) {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  }

  openProject(project: any) {
    this.selectedProject = project;
    this.currentImgIndex = 0;
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    this.selectedProject = null;
    document.body.style.overflow = 'auto';
  }

  nextImage(event: Event) {
    event.stopPropagation();
    if (this.selectedProject?.images?.length) {
      this.currentImgIndex = (this.currentImgIndex + 1) % this.selectedProject.images.length;
    }
  }

  prevImage(event: Event) {
    event.stopPropagation();
    if (this.selectedProject?.images?.length) {
      this.currentImgIndex = (this.currentImgIndex - 1 + this.selectedProject.images.length) % this.selectedProject.images.length;
    }
  }
}
