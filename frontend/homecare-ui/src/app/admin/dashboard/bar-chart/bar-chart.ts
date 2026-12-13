import { Component, input, output, effect, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { RevenuePeriodPoint } from '../../../models/dashboard.model';
import { PeriodType } from '../../../core/enums/period-type.enum';

Chart.register(...registerables);

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bar-chart.html',
  styleUrls: ['./bar-chart.css'],
})
export class BarChart implements OnDestroy {
  @ViewChild('barCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasContainer') containerRef!: ElementRef<HTMLDivElement>;

  readonly data = input.required<RevenuePeriodPoint[]>();
  readonly activePeriod = input<PeriodType>(PeriodType.Week);
  readonly periodChange = output<PeriodType>();
  readonly isLoading = input<boolean>(false);

  readonly periods: { key: PeriodType; label: string }[] = [
    { key: PeriodType.Week, label: 'This Week' },
    { key: PeriodType.Month, label: 'This Month' },
    { key: PeriodType.Year, label: 'This Year' },
  ];

  private chart: Chart | null = null;

  constructor() {
    effect(() => {
      const loading = this.isLoading();
      const d = this.data();

      if (loading) {
        this.chart?.destroy();
        this.chart = null;
        return;
      }

      setTimeout(() => {
        if (!this.canvasRef?.nativeElement) return;
        this.buildChart(d);
      }, 0);
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.chart = null;
  }

  onPeriodChange(period: PeriodType): void {
    this.periodChange.emit(period);
  }

  getSkeletonHeight(i: number): number {
    return [55, 80, 40, 90, 65, 75, 45][i - 1];
  }

  private buildChart(d: RevenuePeriodPoint[]): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }

    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const { yMax, stepSize } = this.calcYAxis(d);

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: d.map((p) => p.label),
        datasets: [
          {
            data: d.map((p) => p.revenue),
            backgroundColor: '#4540E1',
            hoverBackgroundColor: '#4540E1',
            borderRadius: {
              topLeft: 4,
              topRight: 4,
              bottomLeft: 0,
              bottomRight: 0,
            },
            barPercentage: 0.4,
            categoryPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: true,
            backgroundColor: '#ffffff',
            titleColor: '#1a1a1a',
            bodyColor: '#4540E1',
            borderColor: '#DDE4EE',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            titleFont: { size: 12, weight: 500 },
            bodyFont: { size: 13, weight: 700 },
            callbacks: {
              title: (items) => items[0].label,
              label: (item) => {
                const v = +(item.raw as number);
                if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
                if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}k`;
                return `$${v}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: {
              display: true,
              color: '#DDE4EE',
              width: 1,
              dash: [],
            },
            ticks: {
              font: { size: 11, weight: 500 },
              color: '#222222',
              maxRotation: 0,
              minRotation: 0,
            },
          },
          y: {
            min: 0,
            max: yMax,
            grid: {
              color: '#DDE4EE',
              lineWidth: 1,
            },
            border: {
              display: true,
              color: '#DDE4EE',
              width: 1,
              dash: [4, 4],
            },
            ticks: {
              stepSize,
              font: { size: 11, weight: 500 },
              color: '#222222',
              callback: (val) => {
                const v = +val;
                if (v === 0) return '0';
                if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(0)}M`;
                return `$${(v / 1_000).toFixed(0)}k`;
              },
            },
          },
        },
      },
    });

    this.setCanvasMinWidth(d);
  }

  private calcYAxis(d: RevenuePeriodPoint[]): { yMax: number; stepSize: number } {
    const maxVal = Math.max(...d.map((p) => p.revenue), 1);

    const niceSteps = [
      1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1_000, 2_000, 5_000, 10_000, 20_000, 25_000,
      50_000, 100_000, 200_000, 250_000, 500_000, 1_000_000, 2_000_000, 2_500_000, 3_000_000,
      4_000_000, 5_000_000, 10_000_000, 20_000_000,
    ];

    const stepSize =
      niceSteps.find((s) => Math.ceil(maxVal / s) <= 5) ?? niceSteps[niceSteps.length - 1];

    const yMax = (Math.ceil(maxVal / stepSize) + 1) * stepSize;

    return { yMax, stepSize };
  }

  private setCanvasMinWidth(d: RevenuePeriodPoint[]): void {
    const count = d.length;
    const container = this.containerRef?.nativeElement;
    if (!container) return;

    const isMobile = window.innerWidth <= 576;

    if (count >= 12 && isMobile) {
      container.style.width = '540px';
      container.style.height = '100%';
    } else {
      container.style.width = '100%';
      container.style.height = '100%';
    }
  }
}
