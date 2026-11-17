import { Routes } from '@angular/router';

export const classesRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./classes-list/classes-list.component').then(c => c.ClassesListComponent)
  },
  {
    path: 'calendar',
    loadComponent: () => import('./session-calendar/session-calendar.component').then(c => c.SessionCalendarComponent)
  },
  {
    path: 'new',
    loadComponent: () => import('./session-form/session-form.component').then(c => c.SessionFormComponent)
  },
  {
    path: ':sessionId/edit',
    loadComponent: () => import('./session-form/session-form.component').then(c => c.SessionFormComponent)
  },
  {
    path: ':sessionId/attendance',
    loadComponent: () => import('./take-attendance/take-attendance.component').then(c => c.TakeAttendanceComponent)
  }
];
