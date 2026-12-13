import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';
import { InputsComponent } from '../../../shared/components/inputs/inputs.components';
import { PartnerApiService } from '../../../services/partner_api.service';
import { ServiceManagementApiService } from '../../../services/service-management-api.service';
import { ServiceType } from '../../../models/service-management/service-type.model';
import { Category } from '../../../models/service-management/category.model';
import { SubCategory } from '../../../models/service-management/subcategory.model';
import { ApiResponse } from '../../../core/models/api-response.model';
import { GlobalService } from '../../../core/services/global.service';
import { SERVICE_PARTNER_SIGNUP_MESSAGES } from '../../../core/constants/app-messages.constants';
interface SelectableOption {
  id: number;
  name: string;
  selected: boolean;
}

interface AttachmentItem {
  file: File;
  objectUrl: string;
  sizeLabel: string;
}

interface EducationFormValue {
  school: string;
  year: string;
  marks: string;
}

interface ProfessionalFormValue {
  company: string;
  role: string;
  from: string;
  to: string;
}

interface LanguageFormValue {
  language: string;
  proficiency: 'basic' | 'intermediate' | 'fluent' | 'native';
}

interface SignupFormValue {
  fullName: string;
  dob: string;
  gender: string;
  mobile: string;
  email: string;
  applyingFor: string | null;
  permanentAddress: string;
  residentialAddress: string;
  education: EducationFormValue[];
  professional: ProfessionalFormValue[];
  languages: LanguageFormValue[];
}

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

interface ApiErrorBody {
  message?: string;
  Message?: string;
}

interface ApiErrorResponse {
  error: ApiErrorBody;
}

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_ATTACHMENTS = 20;
const MAX_CHARS = 250;
const MAX_EDUCATION = 5;
const MAX_PROFESSIONAL = 5;
const MAX_LANGUAGES = 4;

const ALLOWED_ATTACH_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/png',
  'image/jpeg',
]);
const ALLOWED_ATTACH_EXT = /\.(pdf|docx?|txt|png|jpe?g)$/i;
const ALLOWED_PROFILE_TYPES = new Set(['image/jpeg', 'image/png']);

function minAge18Validator(): ValidatorFn {
  return (control: AbstractControl) => {
    const val = control.value as string;
    if (!val) return null;
    const dob = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dob >= today) return { futureDate: true };
    const threshold = new Date(dob);
    threshold.setFullYear(threshold.getFullYear() + 18);
    return threshold <= today ? null : { minAge: true };
  };
}

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function extractItems<T>(res: ApiResponse<T[] | PagedResult<T>>): T[] {
  const data = res?.data;
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return (data as PagedResult<T>).items ?? [];
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, InputsComponent],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css',
})
export class SignupComponent implements OnInit, OnDestroy {
  form!: FormGroup;

  profilePreview: string | null = null;
  profileFile: File | null = null;
  profileError = '';

  isSubmitting = false;
  submitError = '';

  readonly maxChars = MAX_CHARS;
  readonly maxAttach = MAX_ATTACHMENTS;
  readonly maxEducation = MAX_EDUCATION;
  readonly maxProfessional = MAX_PROFESSIONAL;
  readonly maxLanguages = MAX_LANGUAGES;
  readonly todayDate = todayIso();

  isLoadingCategories = false;
  isLoadingSubCategories = false;
  serviceTypeOptions: { label: string; value: string }[] = [];
  allCategories: SelectableOption[] = [];
  allSubCategories: SelectableOption[] = [];

  attachments: AttachmentItem[] = [];
  sizeError = false;
  typeError = false;
  attachLimitErr = false;
  attachPartialMsg = '';

  private readonly subs = new Subscription();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private partnerApi: PartnerApiService,
    private serviceManagementApi: ServiceManagementApiService,
    private globalService: GlobalService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      dob: ['', [Validators.required, minAge18Validator()]],
      gender: [null, Validators.required],
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(MAX_CHARS)]],
      applyingFor: [null, Validators.required],
      permanentAddress: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      residentialAddress: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      education: this.fb.array([this.newEducationRow()]),
      professional: this.fb.array([this.newProfessionalRow()]),
      languages: this.fb.array([this.newLanguageRow()]),
    });
    this.loadAllServiceTypes();
    this.subs.add(
      this.form.get('applyingFor')!.valueChanges.subscribe((raw: string | null) => {
        this.allCategories = [];
        this.allSubCategories = [];
        const id = raw != null ? Number(raw) : NaN;
        if (!isNaN(id) && id > 0) this.loadCategoriesByServiceType(id);
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.attachments.forEach((a) => URL.revokeObjectURL(a.objectUrl));
  }

  get educationArray(): FormArray {
    return this.form.get('education') as FormArray;
  }
  get professionalArray(): FormArray {
    return this.form.get('professional') as FormArray;
  }
  get languagesArray(): FormArray {
    return this.form.get('languages') as FormArray;
  }

  get canAddEducation(): boolean {
    return this.educationArray.length < MAX_EDUCATION;
  }
  get canAddProfessional(): boolean {
    return this.professionalArray.length < MAX_PROFESSIONAL;
  }
  get canAddLanguage(): boolean {
    return this.languagesArray.length < MAX_LANGUAGES;
  }

  getAvailableLanguages(currentIndex: number): { label: string; value: string }[] {
    const allLanguages = [
      { label: 'English', value: 'english' },
      { label: 'Hindi', value: 'hindi' },
      { label: 'Gujarati', value: 'gujarati' },
    ];
  
    const usedLanguages = this.languagesArray.controls
      .filter((_, idx) => idx !== currentIndex)
      .map((ctrl) => ctrl.get('language')?.value)
      .filter(Boolean);
  
    return allLanguages.filter((lang) => !usedLanguages.includes(lang.value));
  }

  get selectedCategories(): SelectableOption[] {
    return this.allCategories.filter((c) => c.selected);
  }
  get selectedSubCategories(): SelectableOption[] {
    return this.allSubCategories.filter((s) => s.selected);
  }

  fieldLen(path: string): number {
    return ((this.form.get(path)?.value as string) ?? '').length;
  }
  arrayFieldLen(arrayName: string, i: number, field: string): number {
    return (((this.form.get(arrayName) as FormArray)?.at(i)?.get(field)?.value as string) ?? '')
      .length;
  }
  asGroup(ctrl: AbstractControl): FormGroup {
    return ctrl as FormGroup;
  }

  private loadAllServiceTypes(): void {
    this.serviceManagementApi.getServiceTypes(1, 1000).subscribe({
      next: (res) => {
        const items = (res.data?.items ?? []) as ServiceType[];
        this.serviceTypeOptions = items
          .filter((t) => t.isActive && !t.isDeleted)
          .map((t) => ({ label: t.name, value: String(t.id) }));
      },
      error: () => {}
    });
  }
  
  private loadCategoriesByServiceType(serviceTypeId: number): void {
    this.isLoadingCategories = true;
    this.serviceManagementApi.getCategories(serviceTypeId).subscribe({
      next: (res) => {
        const items = extractItems<Category>(
          res as ApiResponse<Category[] | PagedResult<Category>>
        );
        this.allCategories = items
          .filter((c) => c.isActive && !c.isDeleted)
          .map((c) => ({ id: c.id, name: c.name, selected: false }));
        this.isLoadingCategories = false;
      },
      error: () => {
        this.isLoadingCategories = false;
      },
    });
  }

  private loadSubCategoriesForSelectedCategories(): void {
    const selected = this.allCategories.filter((c) => c.selected);
    if (!selected.length) {
      this.allSubCategories = [];
      return;
    }

    this.isLoadingSubCategories = true;
    const prevIds = new Set(this.allSubCategories.filter((s) => s.selected).map((s) => s.id));

    forkJoin(selected.map((cat) => this.serviceManagementApi.getSubCategories(cat.id))).subscribe({
      next: (results) => {
        const merged: SelectableOption[] = [];
        results.forEach((res) => {
          const items = extractItems<SubCategory>(
            res as ApiResponse<SubCategory[] | PagedResult<SubCategory>>
          );
          items
            .filter((s) => s.isActive && !s.isDeleted)
            .forEach((s) => {
              if (!merged.some((m) => m.id === s.id))
                merged.push({ id: s.id, name: s.name, selected: prevIds.has(s.id) });
            });
        });
        this.allSubCategories = merged;
        this.isLoadingSubCategories = false;
      },
      error: () => {
        this.isLoadingSubCategories = false;
      },
    });
  }

  toggleCategory(cat: SelectableOption): void {
    cat.selected = !cat.selected;
    this.loadSubCategoriesForSelectedCategories();
  }
  toggleSubCategory(sub: SelectableOption): void {
    sub.selected = !sub.selected;
  }

  private newEducationRow(): FormGroup {
    return this.fb.group({
      school: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      year: ['', Validators.required],
      marks: ['', Validators.required],
    });
  }

  private newProfessionalRow(): FormGroup {
    return this.fb.group({
      company: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      role: ['', [Validators.required, Validators.maxLength(MAX_CHARS)]],
      from: ['', Validators.required],
      to: [''],
    });
  }

  private newLanguageRow(): FormGroup {
    return this.fb.group({
      language: [null, Validators.required],
      proficiency: [null, Validators.required],
    });
  }

  addEducation(): void {
    if (!this.canAddEducation) return;
    this.educationArray.push(this.newEducationRow());
  }

  removeEducation(i: number): void {
    if (this.educationArray.length > 1) {
      this.educationArray.removeAt(i);
    }
  }

  addProfessional(): void {
    if (!this.canAddProfessional) return;
    this.professionalArray.push(this.newProfessionalRow());
  }

  removeProfessional(i: number): void {
    if (this.professionalArray.length > 0) {
      this.professionalArray.removeAt(i);
    }
  }

  addLanguage(): void {
    if (!this.canAddLanguage) return;
    this.languagesArray.push(this.newLanguageRow());
  }

  removeLanguage(i: number): void {
    if (this.languagesArray.length > 1) {
      this.languagesArray.removeAt(i);
    }
  }

  onProfileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!ALLOWED_PROFILE_TYPES.has(file.type)) {
      this.profileError = SERVICE_PARTNER_SIGNUP_MESSAGES.PROFILE.INVALID_TYPE;
      return;
    }
    this.profileError = '';
    this.profileFile = file;
    const reader = new FileReader();
    reader.onload = (e) => (this.profilePreview = e.target?.result as string);
    reader.readAsDataURL(file);
  }

  private isAllowedAttachment(file: File): boolean {
    return ALLOWED_ATTACH_TYPES.has(file.type) || ALLOWED_ATTACH_EXT.test(file.name);
  }

  private formatBytes(bytes: number): string {
    return bytes >= 1024 * 1024
      ? (bytes / (1024 * 1024)).toFixed(1) + ' MB'
      : (bytes / 1024).toFixed(0) + ' KB';
  }
  private formatDate(date: any): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  private processFiles(files: FileList | File[]): void {
    this.sizeError = false;
    this.typeError = false;
    this.attachLimitErr = false;
    this.attachPartialMsg = '';

    const incoming = Array.from(files);
    let addedCount = 0;
    let ignoredDueToLimit = 0;
    let ignoredDueToType = 0;
    let ignoredDueToSize = 0;

    for (const file of incoming) {
      if (!this.isAllowedAttachment(file)) {
        ignoredDueToType++;
        continue;
      }

      if (file.size > MAX_FILE_BYTES) {
        ignoredDueToSize++;
        continue;
      }

      if (this.attachments.length >= MAX_ATTACHMENTS) {
        ignoredDueToLimit++;
        continue;
      }

      this.attachments.push({
        file,
        objectUrl: URL.createObjectURL(file),
        sizeLabel: this.formatBytes(file.size),
      });
      addedCount++;
    }

    if (ignoredDueToType > 0) this.typeError = true;
    if (ignoredDueToSize > 0) this.sizeError = true;
    if (ignoredDueToLimit > 0) this.attachLimitErr = true;

    if (ignoredDueToLimit > 0 && addedCount > 0) {
      this.attachPartialMsg =
      SERVICE_PARTNER_SIGNUP_MESSAGES.ATTACHMENT.PARTIAL_UPLOAD(
        addedCount,
        ignoredDueToLimit,
        MAX_ATTACHMENTS
      );
    } else if (ignoredDueToLimit > 0 && addedCount === 0) {
      this.attachPartialMsg = SERVICE_PARTNER_SIGNUP_MESSAGES.ATTACHMENT.LIMIT_REACHED(MAX_ATTACHMENTS);
    }
  }

  onAttachmentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) this.processFiles(input.files);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer?.files) this.processFiles(event.dataTransfer.files);
  }

  removeAttachment(i: number): void {
    URL.revokeObjectURL(this.attachments[i].objectUrl);
    this.attachments.splice(i, 1);
    if (this.attachments.length < MAX_ATTACHMENTS) {
      this.attachLimitErr = false;
      this.attachPartialMsg = '';
    }
  }

  onApply(): void {
    this.submitError = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const fv = this.form.getRawValue() as SignupFormValue;
    const applyingForId = Number(fv.applyingFor);
    this.isSubmitting = true;

    this.partnerApi
      .register(
        {
          fullName: fv.fullName,
          dob: this.formatDate(fv.dob),
          gender: fv.gender,
          mobile: fv.mobile,
          email: fv.email,
          applyingFor: isNaN(applyingForId) ? undefined : applyingForId,
          permanentAddress: fv.permanentAddress,
          residentialAddress: fv.residentialAddress,
          education: fv.education.map((e: EducationFormValue) => ({
            school: e.school,
            passingYear: e.year,
            marks: e.marks,
          })),
          professional: this.professionalArray.controls.map((control: AbstractControl) => {
            const p = control.value;
          
            return {
              company: p.company,
              role: p.role,
              from: this.formatDate(p.from),
              to: p.to ? this.formatDate(p.to) : undefined, 
              isCurrent: !p.to,
            };
          }),
          skills: this.selectedCategories.map((c) => c.id),
          services: this.selectedSubCategories.map((s) => s.id),
          languages: fv.languages.map((l: LanguageFormValue) => ({
            language: l.language,
            proficiency: l.proficiency as 'basic' | 'intermediate' | 'fluent' | 'native',
          })),
        },
        this.profileFile,
        this.attachments.map((a) => a.file)
      )
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          this.globalService.showSuccess(
            SERVICE_PARTNER_SIGNUP_MESSAGES.SUBMISSION.SUCCESS_MESSAGE,
            SERVICE_PARTNER_SIGNUP_MESSAGES.SUBMISSION.SUCCESS_TITLE
          );
          this.router.navigate(
            [APP_ROUTES.PARTNER.ROOT, APP_ROUTES.PARTNER.THANK_YOU],
            { queryParams: { id: res.id } }
          );
        },
        error: (err: ApiErrorResponse) => {
          this.isSubmitting = false;
          this.submitError =
            err?.error?.message ??
            err?.error?.Message ??
            SERVICE_PARTNER_SIGNUP_MESSAGES.SUBMISSION.ERROR_DEFAULT;
        },
      });
  }
  
  goToHome(): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.HOME]);
  }
}
