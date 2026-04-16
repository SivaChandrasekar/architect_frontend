import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit {
  activeTab: 'sections' | 'location' = 'sections';
  sections: any[] = [];
  location: any = {};
  
  loading = false;
  sidebarOpen = false; // Mobile sidebar toggle
  statusMsg = '';
  uploadingSectionId: number | null = null; // Track specific section upload

  constructor(
    private api: ApiConfig,
    private data: DataService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onFileSelected(event: any, section: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    this.uploadingSectionId = section.id;
    const formData = new FormData();
    formData.append('file', file);

    this.data.post(this.api.UPLOAD, formData).subscribe({
      next: (res: any) => {
        section.image_url = res.url;
        this.uploadingSectionId = null;
        this.showStatus('Image uploaded successfully');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.uploadingSectionId = null;
        this.showStatus('Upload failed: ' + (err.error?.error || 'Unknown error'), true);
      }
    });
  }

  ngOnInit() {
    this.loadSections();
    this.loadLocation();
  }

  loadSections() {
    this.data.get(this.api.HOME).subscribe((res: any) => {
      this.sections = res;
      this.cdr.detectChanges();
    });
  }

  loadLocation() {
    this.data.get(this.api.LOCATION).subscribe({
      next: (res: any) => {
        this.location = res;
        this.cdr.detectChanges();
      },
      error: () => {
        this.location = {}; // Empty if not found
        this.cdr.detectChanges();
      }
    });
  }

  updateSection(section: any) {
    this.loading = true;
    this.data.put(`${this.api.HOME}/${section.id}`, section).subscribe({
      next: () => {
        this.showStatus('Section updated successfully');
        this.loading = false;
      },
      error: () => {
        this.showStatus('Failed to update section', true);
        this.loading = false;
      }
    });
  }

  saveLocation() {
    this.loading = true;
    this.data.post(this.api.LOCATION, this.location).subscribe({
      next: () => {
        this.showStatus('Location settings saved');
        this.loading = false;
      },
      error: () => {
        this.showStatus('Failed to save location', true);
        this.loading = false;
      }
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
  }

  private showStatus(msg: string, isError = false) {
    this.statusMsg = msg;
    setTimeout(() => this.statusMsg = '', 3000);
  }
}
