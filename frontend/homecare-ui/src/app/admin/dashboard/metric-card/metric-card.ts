import { Component, input } from '@angular/core';
import { MetricStat } from '../../../models/dashboard.model';

@Component({
  selector: 'app-metric-card',
  imports: [],
  templateUrl: './metric-card.html',
  styleUrl: './metric-card.css',
})
export class MetricCard {
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly stat = input.required<MetricStat>();
  readonly isLoading = input<boolean>(false);
}
