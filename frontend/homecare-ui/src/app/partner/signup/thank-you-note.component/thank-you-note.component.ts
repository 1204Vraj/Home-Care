import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { APP_ROUTES } from '../../../core/constants/app-routes.constants';

@Component({
  selector: 'app-thank-you-note',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './thank-you-note.component.html',
  styleUrls: ['./thank-you-note.component.css']
})
export class ThankYouNoteComponent implements OnInit {
  applicationId: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.applicationId = this.route.snapshot.queryParamMap.get('id');
  }

  goToHome(): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.HOME]);
  }

  viewServices(): void {
    this.router.navigate([APP_ROUTES.CUSTOMER.ROOT, APP_ROUTES.CUSTOMER.SERVICES]);
  }
}