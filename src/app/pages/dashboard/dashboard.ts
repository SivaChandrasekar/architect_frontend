import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { LocalDataService } from '../../core/services/local-data.service';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit {
  activeTab: 'home' | 'projects' | 'videos' | 'about' | 'experiences' | 'feedback' | 'profile' | 'location' | 'company-register' = 'home';
  
  sections: any[] = [];
  location: any = {};
  projects: any[] = [];
  videos: any[] = [];
  experiences: any[] = [];
  feedbacks: any[] = [];
  about: any = {};
  profile: any = {};
  
  loading = false;
  sidebarOpen = false;
  statusMsg = '';
  
  newSection: any = { section_type: 'Hero', title: '', description: '', image_url: '' };
  newProject: any = { title: '', description: '', location: '', cover_image: '', project_type: 'architecture', images: [] };
  newVideo: any = { title: '', description: '', video_url: '' };
  newExperience: any = { year: '', title: '', description: '', icon: 'milestone' };
  newFeedback: any = { client_name: '', company: '', description: '' };
  
  companyRegister: any = { title: '' };

  constructor(
    public localData: LocalDataService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.initialLoad();
  }

  initialLoad() {
    this.loadSections();
    this.loadLocation();
    this.loadProjects();
    this.loadVideos();
    this.loadExperiences();
    this.loadFeedbacks();
    this.loadAbout();
    this.loadProfile();
    this.loadCompanyRegister();
  }

  loadSections() {
    this.localData.getHomeSections().subscribe(res => {
      this.sections = (res as any[]).sort((a: any, b: any) => a.id - b.id);
      this.cdr.detectChanges();
    });
  }

  saveNewSection() {
    if (!this.newSection.title) { this.toastr.warning('Please enter a title'); return; }
    this.executeAction(
      this.localData.createHomeSection({ ...this.newSection }),
      'Added successfully',
      () => {
        this.loadSections();
        this.newSection = { section_type: 'Hero', title: '', description: '', image_url: '' };
      }
    );
  }

  loadLocation() {
    this.localData.getLocation().subscribe({
      next: res => { this.location = res || {}; this.cdr.detectChanges(); },
      error: () => this.location = {}
    });
  }

  loadProjects() {
    this.localData.getProjects().subscribe(res => {
      this.projects = res as any[];
      this.cdr.detectChanges();
    });
  }

  loadVideos() {
    this.localData.getVideos().subscribe(res => {
      this.videos = res as any[];
      this.cdr.detectChanges();
    });
  }

  loadExperiences() {
    this.localData.getExperiences().subscribe(res => {
      this.experiences = res as any[];
      this.cdr.detectChanges();
    });
  }

  loadFeedbacks() {
    this.localData.getFeedbacks().subscribe(res => {
      this.feedbacks = res as any[];
      this.cdr.detectChanges();
    });
  }

  loadAbout() {
    this.localData.getAbout().subscribe((res: any) => {
      this.about = res || {};
      this.about.craft_title = this.about.craft_title || 'Detail & Craft';
      this.about.craft_heading = this.about.craft_heading || 'Precision in Every Centimeter.';
      this.about.craft_f1_title = this.about.craft_f1_title || 'Sustainable Sourcing';
      this.about.craft_f1_desc = this.about.craft_f1_desc || 'We prioritize local, reclaimed materials that tell a story of their origin while minimizing carbon footprint.';
      this.about.craft_f2_title = this.about.craft_f2_title || 'Lighting Analysis';
      this.about.craft_f2_desc = this.about.craft_f2_desc || 'Every window placement is calculated to maximize natural light based on the sun’s seasonal path.';
      this.cdr.detectChanges();
    });
  }

  loadProfile() {
    this.localData.getProfile().subscribe(res => {
      this.profile = res || {};
      this.cdr.detectChanges();
    });
  }

  loadCompanyRegister() {
    this.localData.getCompanyRegister().subscribe(res => {
      this.companyRegister = res || { title: '' };
      this.cdr.detectChanges();
    });
  }

  onFileSelected(event: any, target: any, field: string = 'image_url') {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    if (field === 'images') {
      Array.from(files).forEach(file => {
        this.localData.handleFileUpload(file).subscribe({
          next: (res: any) => {
            if (!target.images) target.images = [];
            target.images.push(res.url);
            this.cdr.detectChanges();
          },
          error: () => this.toastr.error(`Preview Failed for ${file.name}`, 'Error ❌')
        });
      });
      this.toastr.success('Images added to gallery', 'Updated ✨');
    } else {
      const file = files[0];
      this.localData.handleFileUpload(file).subscribe({
        next: (res: any) => {
          target[field] = res.url;
          this.toastr.success('Media Updated ✨', 'Preview Ready');
          this.cdr.detectChanges();
        },
        error: () => this.toastr.error('Failed to load file', 'Error ❌')
      });
    }
  }

  cycleRotation(target: any, field: string = 'image_url') {
    if (!target[field]) return;
    
    let url = target[field].split('#')[0];
    let fragment = target[field].split('#')[1] || '';
    
    let nextFrag = '';
    if (!fragment) nextFrag = 'rot90';
    else if (fragment === 'rot90') nextFrag = 'rot180';
    else if (fragment === 'rot180') nextFrag = 'rot270';
    else nextFrag = '';
    
    target[field] = nextFrag ? `${url}#${nextFrag}` : url;
    this.cdr.detectChanges();
    this.toastr.info('Rotation Adjusted 🔄', 'Preview');
  }

  getRotationStyle(path: string): string {
    if (!path) return 'none';
    if (path.includes('#rot90')) return 'rotate(90deg) scale(0.7)';
    if (path.includes('#rot180')) return 'rotate(180deg)';
    if (path.includes('#rot270')) return 'rotate(270deg) scale(0.7)';
    return 'none';
  }

  removeGalleryImage(p: any, i: number) { p.images.splice(i, 1); }

  private executeAction(obs: Observable<any>, successMsg: string, onSuccess?: () => void) {
    this.loading = true;
    obs.subscribe({
      next: () => {
        this.toastr.success(successMsg, 'Success ✅');
        if (onSuccess) onSuccess();
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach((input: any) => input.value = '');
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastr.error('Action failed', 'Error ❌');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  saveAbout() {
    this.executeAction(this.localData.saveAbout({ ...this.about }), 'Updated');
  }

  saveProfile() {
    this.executeAction(this.localData.saveProfile({ ...this.profile }), 'Profile Updated');
  }

  saveLocation() {
    this.executeAction(this.localData.saveLocation({ ...this.location }), 'Office Profile & Map Updated');
  }

  saveCompanyRegister() {
    this.executeAction(this.localData.saveCompanyRegister({ ...this.companyRegister }), 'Footer text updated!');
  }

  updateSection(s: any) {
    this.executeAction(
      this.localData.updateHomeSection(s.id, { ...s }),
      'Updated successfully',
      () => this.loadSections()
    );
  }

  deleteSection(id: number) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.executeAction(this.localData.deleteHomeSection(id), 'Item removed', () => this.loadSections());
  }

  saveProject(p: any) {
    const isNew = !p.id;
    const obs = isNew
      ? this.localData.createProject({ ...p })
      : this.localData.updateProject(p.id, { ...p });
    this.executeAction(obs, isNew ? 'Added successfully' : 'Updated successfully', () => {
      this.loadProjects();
      if (isNew) this.newProject = { title: '', description: '', location: '', cover_image: '', project_type: 'architecture', images: [] };
    });
  }

  deleteProject(id: number) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.executeAction(this.localData.deleteProject(id), 'Item removed', () => this.loadProjects());
  }

  saveVideo(v: any) {
    const isNew = !v.id;
    const obs = isNew
      ? this.localData.createVideo({ ...v })
      : this.localData.updateVideo(v.id, { ...v });
    this.executeAction(obs, isNew ? 'Added successfully' : 'Updated successfully', () => {
      this.loadVideos();
      if (isNew) this.newVideo = { title: '', description: '', video_url: '' };
    });
  }

  deleteVideo(id: number) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.executeAction(this.localData.deleteVideo(id), 'Item removed', () => this.loadVideos());
  }

  saveExperience(e: any) {
    const isNew = !e.id;
    const obs = isNew
      ? this.localData.createExperience({ ...e })
      : this.localData.updateExperience(e.id, { ...e });
    this.executeAction(obs, isNew ? 'Added successfully' : 'Updated successfully', () => {
      this.loadExperiences();
      if (isNew) this.newExperience = { year: '', title: '', description: '', icon: 'milestone' };
    });
  }

  deleteExperience(id: number) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.executeAction(this.localData.deleteExperience(id), 'Item removed', () => this.loadExperiences());
  }

  saveFeedback(f: any) {
    const isNew = !f.id;
    const obs = isNew
      ? this.localData.createFeedback({ ...f })
      : this.localData.updateFeedback(f.id, { ...f });
    this.executeAction(obs, isNew ? 'Added successfully' : 'Updated successfully', () => {
      this.loadFeedbacks();
      if (isNew) this.newFeedback = { client_name: '', company: '', description: '' };
    });
  }

  deleteFeedback(id: number) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.executeAction(this.localData.deleteFeedback(id), 'Item removed', () => this.loadFeedbacks());
  }

  logout() { sessionStorage.clear(); this.router.navigate(['/login']); }

  trackByFn(index: number, item: any) {
    return index;
  }
}
