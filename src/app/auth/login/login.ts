import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LocalDataService } from '../../core/services/local-data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login {
  username = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private localData: LocalDataService,
    private router: Router
  ) {}

  login() {
    if (!this.username || !this.password) {
      this.error = 'Please enter both username and password';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      this.localData.login(this.username, this.password).subscribe({
        next: (res: any) => {
          sessionStorage.setItem('token', res.token);
          sessionStorage.setItem('role', res.role);
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          this.loading = false;
          this.error = 'Invalid credentials. Please try again.';
        }
      });
    } catch (err: any) {
      this.loading = false;
      this.error = 'Invalid credentials. Please try again.';
    }
  }
}
