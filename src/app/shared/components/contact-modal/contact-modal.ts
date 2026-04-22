import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../../../core/services/contact.service';
import { DataService } from '../../../core/services/data-service';
import { ApiConfig } from '../../../core/services/api-config';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-contact-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-modal.html',
  styleUrls: ['./contact-modal.scss']
})
export class ContactModalComponent {
  formData = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comments: ''
  };

  submitting = false;

  constructor(
    public contactService: ContactService,
    private data: DataService,
    private api: ApiConfig,
    private toastr: ToastrService
  ) {}

  close() {
    this.contactService.close();
  }

  submit() {
    if (!this.formData.firstName || !this.formData.email) {
      this.toastr.warning('Please provide at least your name and email.', 'Almost there');
      return;
    }

    this.submitting = true;
    
    // We will create the /contact endpoint in the backend next
    this.data.post(this.api.CONTACT, this.formData).subscribe({
      next: () => {
        this.toastr.success('Thank you! Your message has been sent to our studio.', 'Message Sent ✨');
        this.submitting = false;
        this.resetForm();
        this.close();
      },
      error: () => {
        this.toastr.error('Something went wrong. Please try again or call us directly.', 'Connection Error ❌');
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
