import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiConfig {

  BASE_URL = 'http://localhost:8090';

  HOME = `${this.BASE_URL}/home`;
  PROJECT = `${this.BASE_URL}/project`;
  VIDEO = `${this.BASE_URL}/video`;
  LOCATION = `${this.BASE_URL}/location`;
  FEEDBACK = `${this.BASE_URL}/feedback`;
  ABOUT = `${this.BASE_URL}/about`;
  LOGIN = `${this.BASE_URL}/login`;
  UPLOAD = `${this.BASE_URL}/upload`;
}