export interface ExperienceItem {
  company?: string;
  role?: string;
  from?: string;
  to?: string;
  isCurrent: boolean;
}

export interface EducationItem {
  school: string;
  passingYear: string;
  marks: string;
}

export interface LanguageItem {
  language: string;
  proficiency: 'basic' | 'intermediate' | 'fluent' | 'native';
}

export interface AttachmentItem {
  id: number;
  originalName: string;
  mimeType?: string;
  fileSizeBytes: number;
  fileUrl: string;
}

export interface PartnerRegisterPayload {
  fullName: string;
  dob: string;
  gender?: string;
  mobile: string;
  email: string;
  applyingFor?: number;
  permanentAddress: string;
  residentialAddress?: string;
  educationJson?: string;
  professionalJson?: string;
  skillsJson?: string;
  servicesJson?: string;
  languagesJson?: string;
}

export interface PartnerRegisterResponse {
  id: number;
  fullName: string;
  email: string;
  status: string;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface PartnerDetailData {
  id: number;
  externalId: string;
  displayId: string;
  fullName: string;
  email: string;
  mobile: string;
  dob: string;
  gender: string;
  permanentAddress: string;
  residentialAddress: string;
  profileImageUrl: string;
  isActive: boolean;
  serviceTypeName: string;
  status: string;
  educations: PartnerEducation[];
  experiences: PartnerExperience[];
  skills: PartnerCategory[];
  servicesOffered: PartnerSubCategory[];
  languages: PartnerLanguage[];
  documents: PartnerDocument[];
  createdAt: string;
  updatedAt: string | null;
}

export interface PartnerEducation {
  id: number;
  schoolName: string;
  passingYear: number;
  marks: number;
}

export interface PartnerExperience {
  id: number;
  companyName: string;
  role: string;
  fromDate: string;
  toDate: string;
  duration: string;
}

export interface PartnerCategory {
  categoryId: number;
  categoryName: string;
}

export interface PartnerSubCategory {
  subCategoryId: number;
  subCategoryName: string;
}

export interface PartnerLanguage {
  id: number;
  language: string;
  proficiency: string;
}

export interface PartnerDocument {
  id: number;
  fileName: string;
  fileUrl: string;
}

export type PartnerDetailResponse = ApiEnvelope<PartnerDetailData>;

export interface ApprovalResponse {
  success: boolean;
  statusCode: number;
  message: string;
}

export interface PartnerListResponse {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  status: string;
  applyingFor?: number;
  createdAt: string;
}

export interface PagedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}