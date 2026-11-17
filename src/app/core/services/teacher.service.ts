import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TeacherProfileDTO } from '../models';

@Injectable({ providedIn: 'root' })
export class TeacherService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/teachers`;

  /** Lista pública de profesores (sin auth) */
  getPublicTeachers(): Observable<TeacherProfileDTO[]> {
    return this.http.get<TeacherProfileDTO[]>(`${this.apiUrl}/public`);
  }

  /** Ficha pública de un profesor (sin auth) */
  getPublicTeacher(id: number): Observable<TeacherProfileDTO> {
    return this.http.get<TeacherProfileDTO>(`${this.apiUrl}/public/${id}`);
  }

  /** Mi perfil como profesor */
  getMyProfile(): Observable<TeacherProfileDTO> {
    return this.http.get<TeacherProfileDTO>(`${this.apiUrl}/me`);
  }

  /** Actualizar mi perfil como profesor */
  updateMyProfile(data: Partial<TeacherProfileDTO>): Observable<TeacherProfileDTO> {
    return this.http.patch<TeacherProfileDTO>(`${this.apiUrl}/me`, data);
  }

  /** Subir foto de profesor (isCard=false=perfil, isCard=true=tarjeta) */
  uploadPhoto(file: File, isCard = false): Observable<{ url: string }> {
    const form = new FormData();
    form.append('file', file);
    form.append('isCard', String(isCard));
    return this.http.post<{ url: string }>(`${this.apiUrl}/me/photo`, form);
  }

  /** Todos los profesores (admin) */
  getAllTeachers(): Observable<TeacherProfileDTO[]> {
    return this.http.get<TeacherProfileDTO[]>(this.apiUrl);
  }

  /** Actualizar profesor (admin) */
  updateTeacher(id: number, data: Partial<TeacherProfileDTO>): Observable<TeacherProfileDTO> {
    return this.http.patch<TeacherProfileDTO>(`${this.apiUrl}/${id}`, data);
  }
}
