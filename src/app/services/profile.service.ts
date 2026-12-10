import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';

import { Profile, ApiResponse } from '../models/profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly http = inject(HttpClient);

  private readonly endpoint = '/api/profile.json';

  private readonly profile$: Observable<Profile> = this.http
    .get<ApiResponse<Profile>>(this.endpoint)
    .pipe(
      map(response => {
        if (!response.success || !response.data) {
          throw new Error('Invalid profile response.');
        }

        return response.data;
      }),
      shareReplay({
        bufferSize: 1,
        refCount: false
      })
    );

  getProfile(): Observable<Profile> {
    return this.profile$;
  }
}