import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { ContactService } from '../../core/services/contact.service';

import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeUrlPipe],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class Portfolio implements OnInit, OnDestroy {
  projects: any[] = [];
  feedbacks: any[] = [
    {
      id: 3,
      client_name: "Priya Sundar",
      description: "Professional and creative. The team at SJ Architects is top-notch.",
      company: "Tech Innovators"
    },
    {
      id: 2,
      client_name: "Arun Kumar",
      description: "Absolutely stunning designs. They turned our vision into reality with incredible detail.",
      company: "Global Corp India"
    }
  ];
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
