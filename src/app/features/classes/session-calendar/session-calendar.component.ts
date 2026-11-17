import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ClassSessionService } from '../../../core/services/class-session.service';
import { ClassSessionDTO, ClassStatus } from '../../../core/models';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  sessions: ClassSessionDTO[];
}

@Component({
  selector: 'app-session-calendar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  template: `
    <div class="calendar-container">

      <!-- Toolbar -->
      <div class="calendar-toolbar">
        <div class="toolbar-title">
          <mat-icon class="toolbar-icon">calendar_month</mat-icon>
          <div>
            <h1>Calendario de Sesiones</h1>
            <p class="subtitle">Vista mensual de todas las sesiones</p>
          </div>
        </div>

        <div class="nav-controls">
          <button mat-icon-button (click)="prevMonth()" matTooltip="Mes anterior">
            <mat-icon>chevron_left</mat-icon>
          </button>
          <span class="month-label">{{ monthLabel() }}</span>
          <button mat-icon-button (click)="nextMonth()" matTooltip="Mes siguiente">
            <mat-icon>chevron_right</mat-icon>
          </button>
          <button mat-stroked-button (click)="goToToday()" class="today-btn">Hoy</button>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      } @else {

        <!-- Leyenda -->
        <div class="legend">
          <span class="legend-item scheduled">● Programada</span>
          <span class="legend-item in-progress">● En curso</span>
          <span class="legend-item completed">● Completada</span>
          <span class="legend-item cancelled">● Cancelada</span>
        </div>

        <!-- Cuadrícula del calendario -->
        <mat-card class="calendar-card">
          <mat-card-content>
            <!-- Cabecera de días -->
            <div class="calendar-grid header-row">
              @for (day of weekdays; track day) {
                <div class="weekday-header">{{ day }}</div>
              }
            </div>

            <!-- Semanas -->
            <div class="calendar-grid">
              @for (day of calendarDays(); track day.date.getTime()) {
                <div class="calendar-cell"
                     [class.other-month]="!day.isCurrentMonth"
                     [class.today]="day.isToday">

                  <div class="cell-date">{{ day.date.getDate() }}</div>

                  <div class="cell-sessions">
                    @for (session of day.sessions.slice(0, 3); track session.id) {
                      <div class="session-pill"
                           [class]="'pill-' + session.status.toLowerCase()"
                           [matTooltip]="session.sessionName + ' — ' + session.courseName + (session.location ? ' @ ' + session.location : '')"
                           [routerLink]="['/classes', session.id, 'attendance']">
                        {{ formatTime(session.scheduledDate) }} {{ session.courseName | slice:0:12 }}
                      </div>
                    }
                    @if (day.sessions.length > 3) {
                      <div class="more-pill">+{{ day.sessions.length - 3 }} más</div>
                    }
                  </div>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Panel lateral — sesiones del mes -->
        <div class="sessions-summary">
          <h3>Sesiones del mes ({{ allSessions().length }})</h3>
          @if (allSessions().length === 0) {
            <p class="empty-msg">Sin sesiones este mes.</p>
          } @else {
            <div class="session-list">
              @for (s of allSessions(); track s.id) {
                <div class="session-row" [class]="'row-' + s.status.toLowerCase()">
                  <span class="dot" [class]="'dot-' + s.status.toLowerCase()">●</span>
                  <div class="session-info">
                    <div class="session-name">{{ s.sessionName }}</div>
                    <div class="session-meta">
                      {{ s.scheduledDate | date:'EEE dd/MM HH:mm':'':'es' }} — {{ s.courseName }}
                      @if (s.location) { <span>&#64; {{ s.location }}</span> }
                    </div>
                  </div>
                  <a mat-icon-button [routerLink]="['/classes', s.id, 'attendance']" matTooltip="Pasar lista">
                    <mat-icon>how_to_reg</mat-icon>
                  </a>
                </div>
              }
            </div>
          }
        </div>

      }
    </div>
  `,
  styles: [`
    .calendar-container { max-width: 1100px; margin: 0 auto; padding: 24px 16px; }

    .calendar-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 20px;
    }
    .toolbar-title { display: flex; align-items: center; gap: 14px; }
    .toolbar-icon {
      font-size: 36px; width: 36px; height: 36px;
      color: var(--mat-sys-primary, #2d5a3d);
    }
    h1 { margin: 0; font-size: 1.5rem; font-weight: 600; }
    .subtitle { margin: 0; font-size: 0.875rem; color: var(--mat-sys-outline, #666); }

    .nav-controls { display: flex; align-items: center; gap: 8px; }
    .month-label { font-size: 1.1rem; font-weight: 500; min-width: 160px; text-align: center; }
    .today-btn { border-radius: 20px; }

    .legend {
      display: flex; gap: 16px; flex-wrap: wrap;
      margin-bottom: 12px; font-size: 0.8rem;
    }
    .legend-item { display: flex; align-items: center; gap: 4px; }
    .scheduled { color: #1976d2; }
    .in-progress { color: #e65100; }
    .completed { color: #2e7d32; }
    .cancelled { color: #c62828; }

    .calendar-card { overflow: hidden; }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
    }
    .header-row {
      background: var(--mat-sys-surface-container, #f5f5f5);
      border-bottom: 1px solid var(--mat-sys-outline-variant, #ddd);
    }
    .weekday-header {
      padding: 8px 4px;
      text-align: center;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--mat-sys-outline, #666);
      text-transform: uppercase;
    }

    .calendar-cell {
      min-height: 110px;
      border-right: 1px solid var(--mat-sys-outline-variant, #eee);
      border-bottom: 1px solid var(--mat-sys-outline-variant, #eee);
      padding: 4px;
      position: relative;
    }
    .calendar-cell.other-month { background: var(--mat-sys-surface-container-lowest, #fafafa); }
    .calendar-cell.today { background: #e8f5e9; }
    .calendar-cell.today .cell-date {
      background: #2d5a3d; color: #fff;
      border-radius: 50%; width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
    }

    .cell-date {
      font-size: 0.8rem; font-weight: 500;
      color: var(--mat-sys-on-surface, #333);
      margin-bottom: 2px;
      width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
    }
    .other-month .cell-date { color: var(--mat-sys-outline, #bbb); }

    .cell-sessions { display: flex; flex-direction: column; gap: 2px; }

    .session-pill {
      font-size: 0.68rem;
      padding: 2px 5px;
      border-radius: 4px;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: opacity .15s;
    }
    .session-pill:hover { opacity: .8; }
    .pill-scheduled   { background: #e3f2fd; color: #0d47a1; }
    .pill-in_progress { background: #fff3e0; color: #bf360c; }
    .pill-completed   { background: #e8f5e9; color: #1b5e20; }
    .pill-cancelled   { background: #ffebee; color: #b71c1c; text-decoration: line-through; }
    .pill-postponed   { background: #f3e5f5; color: #4a148c; }

    .more-pill {
      font-size: 0.65rem; color: var(--mat-sys-outline, #666);
      padding: 1px 4px;
    }

    .loading-center { display: flex; justify-content: center; padding: 64px; }

    /* Panel lateral */
    .sessions-summary { margin-top: 20px; }
    .sessions-summary h3 { font-size: 1rem; font-weight: 600; margin-bottom: 12px; }
    .empty-msg { color: var(--mat-sys-outline, #999); font-size: 0.875rem; }
    .session-list { display: flex; flex-direction: column; gap: 8px; }
    .session-row {
      display: flex; align-items: center; gap: 10px;
      background: var(--mat-sys-surface-container, #f8f8f8);
      border-radius: 8px; padding: 8px 12px;
    }
    .dot { font-size: 1.2rem; }
    .dot-scheduled { color: #1976d2; }
    .dot-in_progress { color: #e65100; }
    .dot-completed { color: #2e7d32; }
    .dot-cancelled { color: #c62828; }
    .dot-postponed { color: #8e24aa; }
    .session-info { flex: 1; }
    .session-name { font-size: 0.9rem; font-weight: 500; }
    .session-meta { font-size: 0.78rem; color: var(--mat-sys-outline, #666); }
  `]
})
export class SessionCalendarComponent implements OnInit {
  private sessionService = inject(ClassSessionService);

  readonly weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  currentDate = signal(new Date());
  loading = signal(true);
  allSessions = signal<ClassSessionDTO[]>([]);

  monthLabel = computed(() => {
    const d = this.currentDate();
    return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
             .replace(/^\w/, c => c.toUpperCase());
  });

  calendarDays = computed<CalendarDay[]>(() => {
    const d = this.currentDate();
    const year = d.getFullYear();
    const month = d.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay  = new Date(year, month + 1, 0);
    const today    = new Date();

    // ISO week: Monday = 0
    let startDow = (firstDay.getDay() + 6) % 7;
    const days: CalendarDay[] = [];

    // Días del mes anterior
    for (let i = startDow - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({ date, isCurrentMonth: false, isToday: false, sessions: [] });
    }

    // Días del mes actual
    const sessions = this.allSessions();
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      const isToday = date.toDateString() === today.toDateString();
      const daySessions = sessions.filter(s => {
        const sd = new Date(s.scheduledDate);
        return sd.getFullYear() === year &&
               sd.getMonth() === month &&
               sd.getDate() === day;
      });
      days.push({ date, isCurrentMonth: true, isToday, sessions: daySessions });
    }

    // Rellenar hasta completar la última semana
    while (days.length % 7 !== 0) {
      const last = days[days.length - 1].date;
      const date = new Date(last.getTime() + 86400000);
      days.push({ date, isCurrentMonth: false, isToday: false, sessions: [] });
    }

    return days;
  });

  ngOnInit(): void {
    this.loadSessions();
  }

  prevMonth(): void {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
    this.loadSessions();
  }

  nextMonth(): void {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
    this.loadSessions();
  }

  goToToday(): void {
    this.currentDate.set(new Date());
    this.loadSessions();
  }

  formatTime(isoDate: string): string {
    return new Date(isoDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  private loadSessions(): void {
    const d = this.currentDate();
    const from = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
    const to   = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString();

    this.loading.set(true);
    this.sessionService.getCalendarSessions(from, to).subscribe({
      next: (sessions) => {
        this.allSessions.set(sessions.sort(
          (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
        ));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
