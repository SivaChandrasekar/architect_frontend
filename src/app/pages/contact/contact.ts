import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ContactService } from '../../core/services/contact.service';
import { LocalDataService } from '../../core/services/local-data.service';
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
    private localData: LocalDataService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadLocation();
  }

  loadLocation() {
    this.loading = true;
    this.localData.getLocation().subscribe({
      next: (res: any) => {
        const finalLoc = Array.isArray(res) ? res[0] : res;
        this.processLocation(finalLoc);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Location Load Failed:", err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private processLocation(loc: any) {
    if (!loc) return;
    const studioName = loc.name || 'SJ ARCHITECTS & BUILDERS';

    if (studioName.toUpperCase().includes('SJ ARCHITECTS')) {
      loc.mapUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3930.208628256384!2d78.13917190000001!3d9.916575199999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00c5a15568a8c5%3A0x773b56971f4a6741!2sSJ%20Architects%20and%20Builders!5e0!3m2!1sen!2sin!4v1777028062362!5m2!1sen!2sin";
    } else {
      const addressStr = `${loc.address || ''} ${loc.city || ''} ${loc.country || ''}`.trim();
      const lat = loc.lat || 0;
      const lng = loc.lng || 0;
      let query = '';
      if (lat && lng) {
        query = `${lat},${lng} (${studioName})`;
      } else {
        query = `${studioName}, ${addressStr}`;
      }
      loc.mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=18&output=embed`;
    }

    this.location = loc;
  }

  submit() {
    if (!this.formData.firstName || !this.formData.email) {
      this.toastr.warning('Please provide at least your name and email.', 'Almost there');
      return;
    }

    this.submitting = true;
    this.localData.submitContact(this.formData).subscribe({
      next: () => {
        this.toastr.success('Thank you! Your message has been sent to our studio.', 'Message Sent ✨');
        this.submitting = false;
        this.resetForm();
      },
      error: () => {
        this.toastr.error('Something went wrong. Please try again.', 'Error ❌');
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
