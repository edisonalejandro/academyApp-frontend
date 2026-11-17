import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reports`;

  /**
   * Descarga el reporte de pagos como archivo Excel.
   * El caller debe usar `saveBlob()` para disparar la descarga.
   */
  downloadPaymentsExcel(from: Date, to: Date): Observable<Blob> {
    const params = new HttpParams()
      .set('from', from.toISOString())
      .set('to', to.toISOString());
    return this.http.get(`${this.baseUrl}/payments/excel`, {
      params,
      responseType: 'blob'
    });
  }

  /**
   * Descarga el reporte de pagos como archivo PDF.
   */
  downloadPaymentsPdf(from: Date, to: Date): Observable<Blob> {
    const params = new HttpParams()
      .set('from', from.toISOString())
      .set('to', to.toISOString());
    return this.http.get(`${this.baseUrl}/payments/pdf`, {
      params,
      responseType: 'blob'
    });
  }

  /** Utilitario: dispara la descarga del blob en el navegador. */
  saveBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
