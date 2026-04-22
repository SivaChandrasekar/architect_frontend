import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ContactService } from '../../core/services/contact.service';
import { DataService } from '../../core/services/data-service';
import { ApiConfig } from '../../core/services/api-config';
import { SafeUrlPipe } from '../../shared/pipes/safe-url.pipe';
import { ToastrService } from 'ngx-toastr';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SafeUrlPipe],
  templateUrl: './contact.html',
  styleUrls: ['./contact.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.6s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class Contact implements OnInit {
  formData = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comments: ''
  };

  location: any = null;
  loading = true;
  submitting = false;

  constructor(
    private contactService: ContactService,
    private data: DataService,
    public api: ApiConfig,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadLocation();
  }

  loadLocation() {
    this.loading = true;
    this.data.get(this.api.LOCATION).subscribe({
      next: (res: any) => {
        const finalLoc = Array.isArray(res) ? res[0] : res;
        this.processLocation(finalLoc);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Location Fetch Failed:", err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private processLocation(loc: any) {
    if (!loc) return;
    this.location = loc;
    const addressStr = `${loc.address || ''} ${loc.city || ''} ${loc.country || ''}`.trim();
    const query = addressStr || "AJ cycle Mart, 14a, Konditholu Main St, Kamarajar Salai, Madurai, Tamil Nadu 625009, India";
    
    this.location.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${this.location.zoom || 15}&output=embed`;
  }

  submit() {
    if (!this.formData.firstName || !this.formData.email) {
      this.toastr.warning('Please provide at least your name and email.', 'Almost there');
      return;
    }

    this.submitting = true;
    this.data.post(this.api.CONTACT, this.formData).subscribe({
      next: () => {
        this.toastr.success('Thank you! Your message has been sent to our studio.', 'Message Sent ✨');
        this.submitting = false;
        this.resetForm();
      },
      error: () => {
        this.toastr.error('Something went wrong. Please try again.', 'Connection Error ❌');
        this.submitting = false;
      }
    });
  }

  private resetForm() {
    this.formData = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      comments: ''
    };
  }
}
