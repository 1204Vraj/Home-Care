import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';;
import { ServiceModel } from '../../../../../models/all_service/service.model';
import { APP_ROUTES } from '../../../../../core/constants/app-routes.constants';
import { ServiceFormComponent } from '../service-form.component/service-form.component';
import { PrimaryButton } from '../../../../../shared/components/buttons/primary-button/primary-button.component';
import { ServiceManagementApiService } from '../../../../../services/service-management-api.service';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, ServiceFormComponent, PrimaryButton],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.css',
})
export class AdminServiceDetailComponent implements OnInit {
  service: ServiceModel | null = null;
  isFormVisible: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private serviceManagementApi: ServiceManagementApiService
  ) {}

  ngOnInit(): void {
    const idParam: string | null = this.route.snapshot.paramMap.get('id');
    const id: number = Number(idParam);
    this.loadService(id);
  }

  loadService(id: number): void {
    this.serviceManagementApi.getById(id).subscribe((res) => {
      this.service = res.data ?? null;
    });
  }

  goBack(): void {
    this.router.navigate([APP_ROUTES.ADMIN.ROOT, APP_ROUTES.ADMIN.SERVICES]);
  }

  openEditModal(): void {
    this.isFormVisible = true;
  }

  onFormSaved(): void {
    this.isFormVisible = false;
    this.loadService(this.service!.id);
  }

  onFormClosed(): void {
    this.isFormVisible = false;
  }
}
