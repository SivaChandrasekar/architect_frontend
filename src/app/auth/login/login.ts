import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiConfig } from '../../core/services/api-config';
import { DataService } from '../../core/services/data-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.html'
})
export class Login {

  username = '';
  password = '';

  constructor(
    private api: ApiConfig,
    private data: DataService,
    private router: Router
  ) {}

  login() {
    const payload = {
      username: this.username,
      password: this.password
    };

    this.data.post(this.api.LOGIN, payload).subscribe((res: any) => {

      localStorage.setItem('token', res.token);

      this.router.navigate(['/dashboard']);
    });
  }
}