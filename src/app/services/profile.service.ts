import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { ApiResponse, Profile } from '../models/profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/profile.php';

  private readonly profile$ = this.http
    .get<ApiResponse<Profile>>(this.apiUrl)
    .pipe(
      map(response => {
        if (!response.success) {
          throw new Error('Não foi possível carregar o perfil.');
        }

        return response.data;
      }),
      shareReplay({ bufferSize: 1, refCount: false })
    );

  getProfile(): Observable<Profile> {
    return this.profile$;
  }
}