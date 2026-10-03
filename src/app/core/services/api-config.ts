import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiConfig {

  BASE_URL = 'http://localhost:8090';

  HOME = `${this.BASE_URL}/home`;
  PROJECT = `${this.BASE_URL}/projects`;
  PROJECT_CRUD = `${this.BASE_URL}/project`;
  VIDEO = `${this.BASE_URL}/videos`;
  VIDEO_CRUD = `${this.BASE_URL}/video`;
  LOCATION = `${this.BASE_URL}/location`;
  FEEDBACKS = `${this.BASE_URL}/feedbacks`;
  FEEDBACK = `${this.BASE_URL}/feedback`;
  ABOUT = `${this.BASE_URL}/about`;
  EXPERIENCES = `${this.BASE_URL}/experiences`;
  EXPERIENCE = `${this.BASE_URL}/experience`;
  PROFILE = `${this.BASE_URL}/profile`;
  LOGIN = `${this.BASE_URL}/login`;
  UPLOAD = `${this.BASE_URL}/upload`;
  CONTACT = `${this.BASE_URL}/contact`;
  COMPANY_REGISTER = `${this.BASE_URL}/company-register`;
}