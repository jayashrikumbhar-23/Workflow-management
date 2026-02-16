import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { map } from 'rxjs';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent implements AfterViewInit {
  private readonly workflowService = inject(WorkflowService);
  private readonly destroyRef = inject(DestroyRef);

  readonly analytics$ = this.workflowService.analytics$;

  readonly statusChartData$ = this.analytics$.pipe(
    map((a) => {
      const labels = Object.keys(a.byStatus);
      const values = labels.map((k) => a.byStatus[k] ?? 0);
      return { labels, values };
    })
  );

  @ViewChild('statusChartCanvas', { static: false })
  statusChartCanvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  ngAfterViewInit(): void {
    // Render once; this is a simple demo chart. (A more advanced version would update on stream changes.)
    setTimeout(() => {
      const canvas = this.statusChartCanvas?.nativeElement;
      if (!canvas) return;

      this.analytics$
        .pipe(map((a) => a.byStatus), takeUntilDestroyed(this.destroyRef))
        .subscribe((byStatus) => {
        const labels = Object.keys(byStatus);
        const data = labels.map((k) => byStatus[k] ?? 0);

        const cfg: ChartConfiguration<'doughnut'> = {
          type: 'doughnut',
          data: {
            labels,
            datasets: [
              {
                data,
                backgroundColor: ['#38bdf8', '#f59e0b', '#22c55e', '#ef4444'],
                borderColor: 'rgba(255,255,255,0.06)',
                borderWidth: 1
              }
            ]
          },
          options: {
            responsive: true,
            plugins: {
              legend: {
                labels: { color: '#e5e7eb' }
              }
            }
          }
        };

          this.chart?.destroy();
          this.chart = new Chart(canvas, cfg);
        });
    });
  }
}

