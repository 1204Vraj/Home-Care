import {
  Component,
  input,
  output,
  effect,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Injector,
  inject,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, CartesianScaleOptions, registerables } from 'chart.js';
import { TopCitiesPoint } from '../../../models/dashboard.model';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, take } from 'rxjs';
import { PeriodType } from '../../../core/enums/period-type.enum';

Chart.register(...registerables);

const PERIOD_LABELS: Record<PeriodType, string> = {
  week: 'This Week',
  month: 'This Month',
  year: 'This Year',
};

@Component({
  selector: 'app-line-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.css',
})
export class LineChart implements AfterViewInit, OnDestroy {
  @ViewChild('lineCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('chartWrapper') chartWrapperRef!: ElementRef<HTMLDivElement>;

  readonly data = input.required<TopCitiesPoint[]>();
  readonly activePeriod = input<PeriodType>(PeriodType.Week);
  readonly periodChange = output<PeriodType>();

  readonly isLoading = input<boolean>(false);
  private chart: Chart | null = null;
  private resizeObserver: ResizeObserver | null = null;

  readonly periods: PeriodType[] = [PeriodType.Week, PeriodType.Month, PeriodType.Year];
  readonly periodLabels = PERIOD_LABELS;

  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      const d = this.data();
      const loading = this.isLoading();
      if (this.chart && !loading) {
        this.updateChart(d);
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.canvasRef?.nativeElement) {
      this.buildChart(this.data());
      return;
    }

    toObservable(this.isLoading, { injector: this.injector })
      .pipe(
        filter((loading) => !loading),
        take(1),
      )
      .subscribe(() => {
        setTimeout(() => {
          if (this.canvasRef?.nativeElement) {
            this.buildChart(this.data());
          }
        });
      });
  }
  onPeriodChange(period: PeriodType): void {
    this.periodChange.emit(period);
  }

  private getCities(d: TopCitiesPoint[]): { city: string; color: string }[] {
    return d[0]?.cities.map((c) => ({ city: c.city, color: c.color })) ?? [];
  }

  private buildDatasets(d: TopCitiesPoint[]) {
    const cities = this.getCities(d);
    return cities.map((c, i) => ({
      label: c.city,
      data: d.map((point) => point.cities[i]?.bookings ?? 0),
      borderColor: c.color,
      backgroundColor: 'transparent',
      borderWidth: 2.5,
      pointRadius: 6,
      pointHoverRadius: 7,
      tension: 0.4,
      fill: true,

      pointBackgroundColor: c.color,
      pointBorderColor: '#ffffff',
      pointBorderWidth: 3,
      pointHoverBorderWidth: 4,
    }));
  }

  private computeYMax(d: TopCitiesPoint[]): number {
    let max = 0;
    d.forEach((point) =>
      point.cities.forEach((c) => {
        if (c.bookings > max) max = c.bookings;
      }),
    );
    if (max === 0) return 10;

    const paddedMax = max * 1.1;

    const magnitude = Math.pow(10, Math.floor(Math.log10(paddedMax)));
    const niceMax = Math.ceil(paddedMax / magnitude) * magnitude;

    return niceMax;
  }

  private formatYTick(val: number, yMax: number): string {
    if (yMax >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (yMax >= 10_000) return `${(val / 1_000).toFixed(0)}k`;
    return val.toString();
  }

  private buildChart(d: TopCitiesPoint[]): void {
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const yMax = this.computeYMax(d);

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: d.map((p) => p.label),
        datasets: this.buildDatasets(d),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: { boxWidth: 12, font: { size: 11 } },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const v: number | null = ctx.parsed.y;
                if (v === null) return '';
                const formatted =
                  yMax >= 1_000_000
                    ? `${(v / 1_000_000).toFixed(2)}M`
                    : yMax >= 10_000
                      ? `${(v / 1_000).toFixed(1)}k`
                      : v.toString();
                return ` ${ctx.dataset.label}: ${formatted}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
          y: {
            max: yMax,
            min: 0,
            grid: { color: '#f0f0f0' },
            ticks: {
              font: { size: 11 },
              callback: (val: string | number) => this.formatYTick(+val, yMax),
            },
          },
        },
      },
    });
    this.attachResizeObserver();
  }

  private attachResizeObserver(): void {
    const wrapper = this.chartWrapperRef.nativeElement;

    this.resizeObserver = new ResizeObserver(() => {
      this.chart?.resize();
    });

    this.resizeObserver.observe(wrapper);
  }

  private updateChart(d: TopCitiesPoint[]): void {
    if (!this.chart) return;
    const yMax = this.computeYMax(d);

    this.chart.data.labels = d.map((p) => p.label);
    this.chart.data.datasets = this.buildDatasets(d);

    const yAxis = this.chart.options.scales?.['y'] as CartesianScaleOptions | undefined;
    if (yAxis) {
      yAxis.max = yMax;
      yAxis.ticks.font = { size: 11 };
      yAxis.ticks.callback = (val: string | number) => this.formatYTick(+val, yMax);
    }
    this.chart.update();
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.chart?.destroy();
  }
}
