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
  imports: [CommonModule, FormsModule, RouterModule],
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
    const addressStr = `${loc.address || ''} ${loc.city || ''} ${loc.country || ''}`.trim();

    // Use name + address for the query, but ensure coordinates are used for centering if available
    const studioName = loc.name || 'SJ ARCHITECTS & BUILDERS';
    const lat = loc.lat || loc.Lat || 0;
    const lng = loc.lng || loc.Lng || 0;

    if (studioName.toUpperCase().includes('SJ ARCHITECTS')) {
      // Use the absolute, exact Google Maps Embed pb= string for S.J Architects and Builders
      // This is the only 100% reliable way to force the exact Place Card to load without an API key
      loc.mapUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3930.208628256384!2d78.13917190000001!3d9.916575199999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00c5a15568a8c5%3A0x773b56971f4a6741!2sSJ%20Architects%20and%20Builders!5e0!3m2!1sen!2sin!4v1777028062362!5m2!1sen!2sin";
    } else {
      let query = '';
      if (lat && lng) {
        query = `${lat},${lng} (${studioName})`;
      } else {
        query = `${studioName}, ${addressStr}`;
      }
      loc.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=18&output=embed`;
    }

    // Ensure coordinates are visible for debugging
    loc.lat = lat;
    loc.lng = lng;

    this.location = loc;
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
