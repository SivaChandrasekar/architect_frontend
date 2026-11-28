import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LocalDataService {
  private siteData: any = null;
  private dataLoaded = new BehaviorSubject<boolean>(false);
  private STORAGE_PREFIX = 'sj_admin_';

  constructor(private http: HttpClient) {
    this.loadSiteData();
  }

  private loadSiteData(): void {
    this.http.get('assets/data/site-data.json').pipe(
      catchError(() => of(null))
    ).subscribe(data => {
      this.siteData = data;
      this.initializeStorage();
      this.dataLoaded.next(true);
    });
  }

  private initializeStorage(): void {
    if (!this.siteData) return;
    
    // Only seed localStorage if no admin overrides exist
    const keys = [
      'home_sections', 'projects', 'videos', 'feedbacks',
      'about', 'profile', 'experiences', 'location',
      'company_register'
    ];

    keys.forEach(key => {
      const storageKey = this.STORAGE_PREFIX + key;
      if (!localStorage.getItem(storageKey) && this.siteData[key]) {
        localStorage.setItem(storageKey, JSON.stringify(this.siteData[key]));
      }
    });
  }

  private getData(key: string): any {
    const storageKey = this.STORAGE_PREFIX + key;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return this.siteData?.[key] || null;
      }
    }
    return this.siteData?.[key] || null;
  }

  private setData(key: string, data: any): void {
    const storageKey = this.STORAGE_PREFIX + key;
    localStorage.setItem(storageKey, JSON.stringify(data));
  }

  private getNextId(items: any[]): number {
    if (!items || items.length === 0) return 1;
    return Math.max(...items.map((i: any) => i.id || 0)) + 1;
  }

  // ==================== HOME SECTIONS ====================
  getHomeSections(): Observable<any[]> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('home_sections') || [])
    );
  }

  createHomeSection(section: any): Observable<any> {
    const sections = this.getData('home_sections') || [];
    section.id = this.getNextId(sections);
    sections.push(section);
    this.setData('home_sections', sections);
    return of({ message: 'Created successfully' });
  }

  updateHomeSection(id: number, section: any): Observable<any> {
    const sections = this.getData('home_sections') || [];
    const index = sections.findIndex((s: any) => s.id === id);
    if (index >= 0) {
      sections[index] = { ...section, id };
      this.setData('home_sections', sections);
    }
    return of({ message: 'Updated' });
  }

  deleteHomeSection(id: number): Observable<any> {
    let sections = this.getData('home_sections') || [];
    sections = sections.filter((s: any) => s.id !== id);
    this.setData('home_sections', sections);
    return of({ message: 'Deleted' });
  }

  // ==================== PROJECTS ====================
  getProjects(): Observable<any[]> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('projects') || [])
    );
  }

  createProject(project: any): Observable<any> {
    const projects = this.getData('projects') || [];
    project.id = this.getNextId(projects);
    projects.push(project);
    this.setData('projects', projects);
    return of({ message: 'Project created' });
  }

  updateProject(id: number, project: any): Observable<any> {
    const projects = this.getData('projects') || [];
    const index = projects.findIndex((p: any) => p.id === id);
    if (index >= 0) {
      projects[index] = { ...project, id };
      this.setData('projects', projects);
    }
    return of({ message: 'Project updated successfully' });
  }

  deleteProject(id: number): Observable<any> {
    let projects = this.getData('projects') || [];
    projects = projects.filter((p: any) => p.id !== id);
    this.setData('projects', projects);
    return of({ message: 'Deleted' });
  }

  // ==================== VIDEOS ====================
  getVideos(): Observable<any[]> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('videos') || [])
    );
  }

  createVideo(video: any): Observable<any> {
    const videos = this.getData('videos') || [];
    video.id = this.getNextId(videos);
    videos.push(video);
    this.setData('videos', videos);
    return of({ message: 'Video added' });
  }

  updateVideo(id: number, video: any): Observable<any> {
    const videos = this.getData('videos') || [];
    const index = videos.findIndex((v: any) => v.id === id);
    if (index >= 0) {
      videos[index] = { ...video, id };
      this.setData('videos', videos);
    }
    return of({ message: 'Video updated successfully' });
  }

  deleteVideo(id: number): Observable<any> {
    let videos = this.getData('videos') || [];
    videos = videos.filter((v: any) => v.id !== id);
    this.setData('videos', videos);
    return of({ message: 'Video deleted' });
  }

  // ==================== FEEDBACKS ====================
  getFeedbacks(): Observable<any[]> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('feedbacks') || [])
    );
  }

  createFeedback(feedback: any): Observable<any> {
    const feedbacks = this.getData('feedbacks') || [];
    feedback.id = this.getNextId(feedbacks);
    feedbacks.push(feedback);
    this.setData('feedbacks', feedbacks);
    return of({ message: 'Feedback added' });
  }

  updateFeedback(id: number, feedback: any): Observable<any> {
    const feedbacks = this.getData('feedbacks') || [];
    const index = feedbacks.findIndex((f: any) => f.id === id);
    if (index >= 0) {
      feedbacks[index] = { ...feedback, id };
      this.setData('feedbacks', feedbacks);
    }
    return of({ message: 'Feedback updated' });
  }

  deleteFeedback(id: number): Observable<any> {
    let feedbacks = this.getData('feedbacks') || [];
    feedbacks = feedbacks.filter((f: any) => f.id !== id);
    this.setData('feedbacks', feedbacks);
    return of({ message: 'Feedback deleted' });
  }

  // ==================== ABOUT ====================
  getAbout(): Observable<any> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('about') || {})
    );
  }

  saveAbout(about: any): Observable<any> {
    this.setData('about', about);
    return of({ message: 'About saved' });
  }

  // ==================== PROFILE ====================
  getProfile(): Observable<any> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('profile') || {})
    );
  }

  saveProfile(profile: any): Observable<any> {
    this.setData('profile', profile);
    return of({ message: 'Profile saved' });
  }

  // ==================== EXPERIENCES ====================
  getExperiences(): Observable<any[]> {
    return this.ensureLoaded().pipe(
      map(() => {
        const experiences = this.getData('experiences') || [];
        return experiences.sort((a: any, b: any) => (b.year || '').localeCompare(a.year || ''));
      })
    );
  }

  createExperience(exp: any): Observable<any> {
    const experiences = this.getData('experiences') || [];
    exp.id = this.getNextId(experiences);
    experiences.push(exp);
    this.setData('experiences', experiences);
    return of({ message: 'Experience added' });
  }

  updateExperience(id: number, exp: any): Observable<any> {
    const experiences = this.getData('experiences') || [];
    const index = experiences.findIndex((e: any) => e.id === id);
    if (index >= 0) {
      experiences[index] = { ...exp, id };
      this.setData('experiences', experiences);
    }
    return of({ message: 'Updated' });
  }

  deleteExperience(id: number): Observable<any> {
    let experiences = this.getData('experiences') || [];
    experiences = experiences.filter((e: any) => e.id !== id);
    this.setData('experiences', experiences);
    return of({ message: 'Deleted' });
  }

  // ==================== LOCATION ====================
  getLocation(): Observable<any> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('location') || {
        name: 'SJ Architects & Builders',
        address: 'Configure your address in the dashboard'
      })
    );
  }

  saveLocation(location: any): Observable<any> {
    this.setData('location', location);
    return of({ message: 'Location saved' });
  }

  deleteLocation(): Observable<any> {
    localStorage.removeItem(this.STORAGE_PREFIX + 'location');
    return of({ message: 'Location deleted' });
  }

  // ==================== COMPANY REGISTER ====================
  getCompanyRegister(): Observable<any> {
    return this.ensureLoaded().pipe(
      map(() => this.getData('company_register') || { title: '© 2024 SJ ARCHITECTS & BUILDERS. ALL RIGHTS RESERVED.' })
    );
  }

  saveCompanyRegister(data: any): Observable<any> {
    this.setData('company_register', data);
    return of({ message: 'Company register saved' });
  }

  // ==================== CONTACT (Save locally) ====================
  submitContact(contact: any): Observable<any> {
    const contacts = this.getData('contact_leads') || [];
    contact.id = this.getNextId(contacts);
    contact.submitted_at = new Date().toISOString();
    contacts.push(contact);
    this.setData('contact_leads', contacts);
    return of({ message: 'Thank you! We have received your inquiry.' });
  }

  getContactLeads(): Observable<any[]> {
    return of(this.getData('contact_leads') || []);
  }

  // ==================== AUTH (Local) ====================
  login(username: string, password: string): Observable<any> {
    // Hardcoded admin credentials for frontend-only mode
    if (username === 'Shafafrin' && password === 'admin123') {
      const token = 'local_admin_token_' + Date.now();
      return of({
        message: 'Login success',
        token: token,
        role: 'admin'
      });
    }
    throw { status: 401, error: 'Invalid credentials' };
  }

  // ==================== FILE HANDLING (Local preview) ====================
  handleFileUpload(file: File): Observable<any> {
    return new Observable(observer => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        observer.next({ message: 'File uploaded', url: url });
        observer.complete();
      };
      reader.onerror = () => {
        observer.error({ error: 'Failed to read file' });
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== UTILITY ====================
  private ensureLoaded(): Observable<boolean> {
    if (this.dataLoaded.value) {
      return of(true);
    }
    return this.dataLoaded.asObservable().pipe(
      map(loaded => {
        if (!loaded) {
          // If still not loaded, try reading from localStorage directly
          return true;
        }
        return loaded;
      })
    );
  }

  // Reset all data to defaults (useful for dashboard)
  resetToDefaults(): void {
    const keys = [
      'home_sections', 'projects', 'videos', 'feedbacks',
      'about', 'profile', 'experiences', 'location',
      'company_register', 'contact_leads'
    ];
    keys.forEach(key => localStorage.removeItem(this.STORAGE_PREFIX + key));
    this.initializeStorage();
  }
}
