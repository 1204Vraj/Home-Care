import { Component, input, output, effect, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { TopServicesData } from '../../../models/dashboard.model';
import { PeriodType } from '../../../core/enums/period-type.enum';

Chart.register(...registerables);

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './donut-chart.html',
  styleUrls: ['./donut-chart.css'],
})
export class DonutChart {
  @ViewChild('donutCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('listContainer') listRef!: ElementRef<HTMLElement>;

  readonly data = input.required<TopServicesData>();
  readonly activePeriod = input<PeriodType>(PeriodType.Week);
  readonly isLoading = input<boolean>(false);
  readonly maxItems = input<number>(10);
  readonly periodChange = output<PeriodType>();
  readonly loadMore = output<void>();

  readonly periods: { key: PeriodType; label: string }[] = [
    { key: PeriodType.Week, label: 'This Week' },
    { key: PeriodType.Month, label: 'This Month' },
    { key: PeriodType.Year, label: 'This Year' },
  ];

  private chart: Chart | null = null;
  isLoadingMore = false;

  constructor() {
    effect(() => {
      const loading = this.isLoading();
      const d = this.data();
      this.isLoadingMore = false;

      if (loading) {
        this.chart?.destroy();
        this.chart = null;
        return;
      }
      setTimeout(() => {
        if (!this.canvasRef?.nativeElement) return;
        if (this.chart) {
          this.updateChart(d);
        } else {
          this.buildChart(d);
        }
      }, 0);
    });
  }

  onPeriodChange(period: PeriodType): void {
    this.periodChange.emit(period);
    if (this.listRef?.nativeElement) {
      this.listRef.nativeElement.scrollTop = 0;
    }
  }

  formatTotal(val: number): string {
    return val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val.toString();
  }

  get canLoadMore(): boolean {
    return this.data().hasMore && this.data().services.length < this.maxItems();
  }

  onListScroll(event: Event): void {
    const el = event.target as HTMLElement;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
    if (nearBottom && this.canLoadMore && !this.isLoadingMore) {
      this.isLoadingMore = true;
      this.loadMore.emit();
    }
  }

  private getOrCreateTooltip(chart: Chart): HTMLElement {
    let tooltipEl = chart.canvas.parentNode?.querySelector<HTMLElement>('#donut-tooltip');
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'donut-tooltip';
      tooltipEl.style.cssText = `
        position: absolute;
        background: #fff;
        border: 1px solid #DDE4EE;
        border-radius: 8px;
        padding: 8px 12px;
        pointer-events: none;
        font-family: Alexandria, sans-serif;
        box-shadow: 0 2px 8px rgba(0,0,0,0.10);
        white-space: nowrap;
        transition: opacity 0.15s ease;
        z-index: 10;
      `;
      chart.canvas.parentNode?.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  private buildChart(d: TopServicesData): void {
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: d.services.map((s) => s.name),
        datasets: [
          {
            data: d.services.map((s) => s.bookings),
            backgroundColor: d.services.map((s) => s.color),
            borderWidth: 2,
            borderColor: '#fff',
            hoverOffset: 6,
          },
        ],
      },
      options: {
        cutout: '78%',
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: 10 },
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: false,
            external: (context) => {
              const { chart, tooltip } = context;
              const tooltipEl = this.getOrCreateTooltip(chart);

              if (tooltip.opacity === 0) {
                tooltipEl.style.opacity = '0';
                return;
              }

              if (tooltip.body) {
                const item = tooltip.dataPoints[0];
                const label = item.label;
                const value = item.raw as number;

                tooltipEl.innerHTML = `
                  <div style="font-size:11px;font-weight:500;color:#1a1a1a;margin-bottom:3px">${label}</div>
                  <div style="font-size:11px;font-weight:500;color:#6c6c6c">${value.toLocaleString()} Bookings</div>
                `;
              }

              const containerRect = (
                chart.canvas.parentNode as HTMLElement
              ).getBoundingClientRect();
              const tooltipWidth = tooltipEl.offsetWidth || 160;
              const x = tooltip.caretX + 12;
              const y = tooltip.caretY - 20;
              const maxX = containerRect.width - tooltipWidth - 4;
              const clampedX = Math.min(x, maxX);

              tooltipEl.style.opacity = '1';
              tooltipEl.style.left = `${clampedX}px`;
              tooltipEl.style.top = `${Math.max(0, y)}px`;
            },
          },
        },
      },
    });
  }

  private updateChart(d: TopServicesData): void {
    if (!this.chart) return;
    this.chart.data.labels = d.services.map((s) => s.name);
    this.chart.data.datasets[0].data = d.services.map((s) => s.bookings);
    this.chart.data.datasets[0].backgroundColor = d.services.map((s) => s.color);
    this.chart.update();
  }
}
