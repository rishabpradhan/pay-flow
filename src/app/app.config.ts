import {  ApplicationConfig, inject, PLATFORM_ID, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { AuthService } from './core/auth/auth-service';
import { catchError, firstValueFrom, of, tap, timeout } from 'rxjs';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { AuthInterceptor } from './core/auth/auth-interceptor';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { TokenService } from './core/auth/token-service/token-service';
import { isPlatformBrowser } from '@angular/common';
import { MessageService } from 'primeng/api';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), 
    MessageService,
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(),
      withInterceptors([AuthInterceptor])),
   provideAppInitializer(() => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);
  const tokenService = inject(TokenService);

  if (!isPlatformBrowser(platformId)) {
    return; // skip on the server
  }

  return firstValueFrom(
    authService.refreshToken().pipe(
      timeout(5000),
      tap((res) => {
        if (res.status === '200') {
          tokenService.setAccessToken(res.data.accessToken);
        }
      }),
      catchError(() => of(null)), // no valid session: app still loads
    ),
  );
}),
    providePrimeNG({
      theme:{
        preset: Aura
      },
      ripple: true
    })
  
  ]
};
