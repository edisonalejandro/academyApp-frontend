import { Routes } from '@angular/router';
import { authGuard, noAuthGuard, adminGuard, teacherGuard, studentGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(c => c.HomeComponent),
    pathMatch: 'full'
    // Sin canActivate para acceso público
  },
  {
    path: 'auth',
    canActivate: [noAuthGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(c => c.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(c => c.RegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(c => c.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(c => c.ResetPasswordComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(c => c.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'courses',
    loadComponent: () => import('./features/courses/courses.component').then(c => c.CoursesComponent)
    // Público - todos pueden ver el catálogo de cursos
  },
  {
    path: 'profesores/:id',
    loadComponent: () => import('./features/teachers/teacher-profile/teacher-profile.component').then(c => c.TeacherProfileComponent)
    // Público - ficha del profesor
  },
  {
    path: 'usuarios',
    canActivate: [adminGuard],
    children: [
      {
        path: 'profesores',
        loadComponent: () => import('./features/teachers/teachers.component').then(c => c.TeachersComponent)
      },
      {
        path: 'alumnos',
        loadComponent: () => import('./features/students/students.component').then(c => c.StudentsComponent)
      },
      {
        path: '',
        redirectTo: 'profesores',
        pathMatch: 'full'
      }
    ]
  },
  // Rutas para Admin
  {
    path: 'catalog',
    loadChildren: () => import('./features/catalog/catalog.routes').then(r => r.catalogRoutes)
  },
  {
    path: 'payments',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/payments/payments.routes').then(r => r.paymentsRoutes)
  },
  {
    path: 'pricing',
    canActivate: [authGuard],
    loadChildren: () => import('./features/pricing/pricing.routes').then(r => r.pricingRoutes)
  },
  // Rutas para Teacher
  {
    path: 'classes',
    canActivate: [teacherGuard],
    loadChildren: () => import('./features/classes/classes.routes').then(r => r.classesRoutes)
  },
  //{
  //  path: 'students',
  //  canActivate: [teacherGuard],
  //  loadChildren: () => import('./features/students/students.routes').then(r => r.studentsRoutes)
  //},
  //// Rutas para Student
  {
    path: 'my-classes',
    canActivate: [studentGuard],
    loadComponent: () => import('./features/students/my-classes/my-classes.component').then(c => c.MyClassesComponent)
  },
  {
    path: 'my-payments',
    canActivate: [studentGuard],
    loadComponent: () => import('./features/students/my-payments/my-payments.component').then(c => c.MyPaymentsComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then(c => c.ProfileComponent)
  },
  {
    path: 'my-attendance',
    canActivate: [studentGuard],
    loadComponent: () => import('./features/students/my-attendance/my-attendance.component').then(c => c.MyAttendanceComponent)
  },
  {
    path: 'enrollments',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/students/enrollment-management/enrollment-management.component').then(c => c.EnrollmentManagementComponent)
  },
  {
    path: 'checkout/webpay-result',
    canActivate: [authGuard],
    loadComponent: () => import('./features/payments/webpay-result/webpay-result.component').then(c => c.WebpayResultComponent)
  },
  {
    path: 'checkout/:courseId',
    canActivate: [authGuard],
    loadComponent: () => import('./features/payments/checkout/checkout.component').then(c => c.PaymentCheckoutComponent)
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];