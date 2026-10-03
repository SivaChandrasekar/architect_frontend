import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService } from '../../../core/services/data-service';
import { ApiConfig } from '../../../core/services/api-config';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer implements OnInit {
  location: any = {};
  footerText: string = ' SJ ARCHITECTS & BUILDERS';

  constructor(private data: DataService, private api: ApiConfig) { }

  ngOnInit() {
    this.data.get(this.api.LOCATION).subscribe((res: any) => {
      this.location = res || {};
    });

    this.data.get(this.api.COMPANY_REGISTER).subscribe((res: any) => {
      if (res && res.title) {
        this.footerText = res.title;
      }
    });
  }

  getWhatsappLink(): string {
    const phone = this.location?.phone || '7904924658';
    const cleanPhone = phone.replace(/\D/g, '');
    const finalPhone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
    const message = encodeURIComponent('Hi! I am interested in your services.');
    return `https://wa.me/${finalPhone}?text=${message}`;
  }

  getPhoneLink(): string {
    const phone = this.location?.phone || '7904924658';
    const cleanPhone = phone.replace(/\D/g, '');
    return `tel:+${cleanPhone}`;
  }
}
