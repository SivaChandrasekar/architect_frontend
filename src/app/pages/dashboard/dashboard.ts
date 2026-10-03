import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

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
    public api: ApiConfig,
    public data: DataService,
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

  loadSections() { this.data.get(this.api.HOME).subscribe(res => { this.sections = (res as any[]).sort((a: any, b: any) => a.id - b.id); this.cdr.detectChanges(); }); }

  saveNewSection() {
    if (!this.newSection.title) { this.toastr.warning('Please enter a title'); return; }
    this.saveListItem(this.api.HOME, this.newSection, true, () => {
      this.loadSections();
      this.newSection = { section_type: 'Hero', title: '', description: '', image_url: '' };
    });
  }
  loadLocation() { this.data.get(this.api.LOCATION).subscribe({ next: res => { this.location = res; this.cdr.detectChanges(); }, error: () => this.location = {} }); }
  loadProjects() { this.data.get(this.api.PROJECT).subscribe(res => { this.projects = res as any[]; this.cdr.detectChanges(); }); }
  loadVideos() { this.data.get(this.api.VIDEO).subscribe(res => { this.videos = res as any[]; this.cdr.detectChanges(); }); }
  loadExperiences() { this.data.get(this.api.EXPERIENCES).subscribe(res => { this.experiences = res as any[]; this.cdr.detectChanges(); }); }
  loadFeedbacks() { this.data.get(this.api.FEEDBACKS).subscribe(res => { this.feedbacks = res as any[]; this.cdr.detectChanges(); }); }
  loadAbout() { 
    this.data.get(this.api.ABOUT).subscribe((res: any) => { 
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
  loadProfile() { this.data.get(this.api.PROFILE).subscribe(res => { this.profile = res; this.cdr.detectChanges(); }); }

  onFileSelected(event: any, target: any, field: string = 'image_url') {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    // Handle multiple files if it's a gallery/images field
    if (field === 'images') {
      Array.from(files).forEach(file => {
        const formData = new FormData();
        formData.append('file', file);
        this.data.post(this.api.UPLOAD, formData).subscribe({
          next: (res: any) => {
            if (!target.images) target.images = [];
            target.images.push(res.url);
            this.cdr.detectChanges();
          },
          error: () => this.toastr.error(`Upload Failed for ${file.name}`, 'Error ❌')
        });
      });
      this.toastr.success('Batch upload started...', 'Uploading 🚀');
    } else {
      // Single file upload for profile, cover, etc.
      const file = files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.data.post(this.api.UPLOAD, formData).subscribe({
        next: (res: any) => {
          target[field] = res.url;
          this.toastr.success('Media Updated ✨', 'Uploaded');
          this.cdr.detectChanges();
        },
        error: () => this.toastr.error('Upload Failed', 'Error ❌')
      });
    }
  }

  cycleRotation(target: any, field: string = 'image_url') {
    if (!target[field]) return;
    
    // Cycle: none -> #rot90 -> #rot180 -> #rot270 -> none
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

  saveSingle(apiPath: string, data: any, msg: string) {
    this.loading = true;
    this.data.post(apiPath, data).subscribe({
      next: () => { 
        this.toastr.success(msg, 'Success ✨'); 
        this.loading = false; 
        this.cdr.detectChanges();
      },
      error: () => { 
        this.toastr.error('Could not save data', 'Save Error ❌'); 
        this.loading = false; 
        this.cdr.detectChanges();
      }
    });
  }

  saveListItem(apiPath: string, item: any, isNew: boolean, loader: () => void) {
    this.loading = true;
    const req = isNew ? this.data.post(apiPath, item) : this.data.put(`${apiPath}/${item.id}`, item);
    req.subscribe({
      next: () => { 
        this.toastr.success(isNew ? 'Added successfully' : 'Updated successfully', 'Success ✅');
        loader(); 
        
        // Force clear all file inputs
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

  deleteListItem(apiPath: string, id: number, loader: () => void) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    this.data.delete(`${apiPath}/${id}`).subscribe({ 
      next: () => { 
        this.toastr.info('Item removed', 'Deleted');
        loader(); 
        this.cdr.detectChanges();
      }, 
      error: () => this.toastr.error('Failed to delete', 'Error') 
    });
  }

  updateSection(s: any) { this.saveListItem(this.api.HOME, s, false, () => this.loadSections()); }
  saveProject(p: any) { this.saveListItem(this.api.PROJECT_CRUD, p, !p.id, () => { this.loadProjects(); if (!p.id) this.newProject = { title: '', description: '', location: '', cover_image: '', project_type: 'architecture', images: [] }; }); }
  saveVideo(v: any) { this.saveListItem(this.api.VIDEO_CRUD, v, !v.id, () => { this.loadVideos(); if (!v.id) this.newVideo = { title: '', description: '', video_url: '' }; }); }
  saveExperience(e: any) { this.saveListItem(this.api.EXPERIENCE, e, !e.id, () => { this.loadExperiences(); if (!e.id) this.newExperience = { year: '', title: '', description: '', icon: 'milestone' }; }); }
  saveFeedback(f: any) { this.saveListItem(this.api.FEEDBACK, f, !f.id, () => { this.loadFeedbacks(); if (!f.id) this.newFeedback = { client_name: '', company: '', description: '' }; }); }

  loadCompanyRegister() { this.data.get(this.api.COMPANY_REGISTER).subscribe(res => { this.companyRegister = res || { title: '' }; this.cdr.detectChanges(); }); }

  logout() { sessionStorage.clear(); this.router.navigate(['/login']); }

  trackByFn(index: number, item: any) {
    return index;
  }
}
