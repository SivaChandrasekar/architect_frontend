import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LocalDataService } from '../../../core/services/local-data.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer implements OnInit {
  location: any = {};
  footerText: string = 'SJ ARCHITECTS & BUILDERS';

  constructor(
    private localData: LocalDataService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.localData.getLocation().subscribe((res: any) => {
      Promise.resolve().then(() => {
        this.location = res || {};
        this.cdr.markForCheck();
      });
    });

    this.localData.getCompanyRegister().subscribe((res: any) => {
      if (res && res.title) {
        Promise.resolve().then(() => {
          this.footerText = res.title;
          this.cdr.markForCheck();
        });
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
