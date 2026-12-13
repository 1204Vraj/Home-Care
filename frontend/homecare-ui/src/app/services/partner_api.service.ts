import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  PartnerRegisterResponse,
  PartnerDetailResponse,
  ApprovalResponse,
  EducationItem,
  ExperienceItem,
  LanguageItem,
} from '../models/partner.models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PartnerApiService {
  private readonly base = `${environment.apiUrl}/ServicePartner`;

  constructor(private http: HttpClient) {}

  register(
    data: {
      fullName: string;
      dob: string;
      gender?: string;
      mobile: string;
      email: string;
      applyingFor?: number;
      permanentAddress: string;
      residentialAddress?: string;
      education: EducationItem[];
      professional: ExperienceItem[];
      skills: number[];
      services: number[];
      languages: LanguageItem[];
    },
    profileImage: File | null,
    attachments: File[]
  ): Observable<PartnerRegisterResponse> {
    const fd = new FormData();
    fd.append('FullName', data.fullName);
    fd.append('Dob', data.dob);
    fd.append('Mobile', data.mobile);
    fd.append('Email', data.email);
    fd.append('PermanentAddress', data.permanentAddress);
    if (data.gender) fd.append('Gender', data.gender);
    if (data.applyingFor != null) fd.append('ServiceTypeId', String(data.applyingFor));
    if (data.residentialAddress) fd.append('ResidentialAddress', data.residentialAddress);
    data.education.forEach((edu, i) => {
      fd.append(`Educations[${i}].SchoolName`, edu.school);
      fd.append(`Educations[${i}].PassingYear`, edu.passingYear);
      fd.append(`Educations[${i}].Marks`, edu.marks);
    });

    data.professional.forEach((exp, i) => {
      fd.append(`Experiences[${i}].CompanyName`, exp.company || '');
      fd.append(`Experiences[${i}].Role`, exp.role || '');
      fd.append(`Experiences[${i}].FromDate`, exp.from || '');
      if (exp.to) fd.append(`Experiences[${i}].ToDate`, exp.to);
    });
    data.languages.forEach((lang, i) => {
      fd.append(`Languages[${i}].Language`, this.mapLanguage(lang.language));
      fd.append(`Languages[${i}].Proficiency`, this.mapProficiency(lang.proficiency));
    });
    data.skills.forEach((id) => fd.append('SkillCategoryIds', String(id)));
    data.services.forEach((id) => fd.append('ServiceSubCategoryIds', String(id)));

    if (profileImage) fd.append('ProfileImage', profileImage);
    attachments.forEach((file) => fd.append('Documents', file));

    return this.http.post<PartnerRegisterResponse>(`${this.base}/register`, fd);
  }
  getById(id: number): Observable<PartnerDetailResponse> {
    return this.http.get<PartnerDetailResponse>(`${this.base}/${id}`);
  }
  approve(id: number): Observable<ApprovalResponse> {
    return this.http.put<ApprovalResponse>(`${this.base}/${id}/approve`, {});
  }
  reject(id: number): Observable<ApprovalResponse> {
    return this.http.put<ApprovalResponse>(`${this.base}/${id}/reject`, {});
  }
  private mapLanguage(lang: string): string {
    switch (lang?.toLowerCase()) {
      case 'english':  return '1';
      case 'hindi':    return '2';
      case 'gujarati': return '3';
      default:         return '1';
    }
  }
  private mapProficiency(p: string): string {
    switch (p?.toLowerCase()) {
      case 'basic':        return '1';
      case 'intermediate': return '2';
      case 'fluent':       return '3';
      case 'native':       return '4';
      default:             return '1';
    }
  }
}