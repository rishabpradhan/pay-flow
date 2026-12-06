import { HttpClient, HttpErrorResponse, HttpEvent, HttpHandler, HttpHandlerFn, HttpInterceptor, HttpInterceptorFn, HttpRequest } from "@angular/common/http";
import { inject, Injectable, PLATFORM_ID } from "@angular/core";
import {TokenService} from "../auth/token-service/token-service";
import {AuthService} from "../auth/auth-service"
import { BehaviorSubject, catchError, filter, finalize, map, Observable, share, shareReplay, switchMap, take, tap, throwError } from "rxjs";
import { Router } from "express";
import { symlink } from "fs";
import { isPlatformBrowser } from "@angular/common";
import { nextTick } from "process";



// better approach by using observable than behavior subject

// const AuthEnpoints = ["/api/v1/signup", "/api/v1/signin", "/api/v1/refresh"];
// const isAuthUrl = (url: string) => AuthEnpoints.some((u) => url.includes(u));

// const withToken = (req: HttpRequest<unknown>, token: string): HttpRequest<unknown> => {
//    return  req.clone({
//         setHeaders: {
//             Authorization : `Bearer ${token}`
//         }
//     });
// }

// let refresh$: Observable<string> | null = null; 

// export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
//     const tokenService = inject(TokenService)
//     const authService = inject(AuthService);
//     const router = inject(Router);

//     if(isAuthUrl(req.url)){
//         return next(req);
//     }

//     const accessToken = tokenService.getAccessToken();
//     const authReq = accessToken ? withToken(req, accessToken): req;

//     return next(authReq).pipe(
//         catchError((error: unknown) => {
//             if(error instanceof HttpErrorResponse && error.status === 401){
//                 return refreshAndRetry(req, next);
//             } else{
//                 return throwError(() => error);
//             }
//         })
//     )
    
// function refreshAndRetry(original: HttpRequest<unknown>, handler: HttpHandlerFn) {
//     if (!refresh$) {
//       refresh$ = authService.refreshToken().pipe(
//         map((res) => {
//           if (res.status !== '200' ) {
//             throw new Error('Token refresh failed');
//           }
//           return res.data;
//         }),
//         tap((data) => {
//           tokenService.setAccessToken(data.accessToken);
//         }),
//         map((data) => data.accessToken),
//         catchError((err) => {
//           router.navigate(['/login']);
//           return throwError(() => err);
//         }),
//         finalize(() => (refresh$ = null)), // always reset, success or failure
//         shareReplay(1),
//       );
//     }

//     return refresh$.pipe(
//       switchMap((newToken) => handler(withToken(original, newToken))),
//     );
//   }

//fixing angular ssr error


export const logInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('START', req.method, req.url);
  return next(req).pipe(finalize(() => console.log('END', req.method, req.url)));
};

let refresh$: Observable<string>| null = null;
const AuthEnpoints = ["/api/v1/signup", "/api/v1/signin", "/api/v1/refresh"];
const isAuthUrl = (url: string) => AuthEnpoints.some((u) => url.includes(u));

  const withToken = (req:HttpRequest<unknown>, token:string):HttpRequest<unknown>=>{
    return req.clone({
      setHeaders:{
        Authorization :`Bearer ${token}`
      }
    })
  }

export const AuthInterceptor: HttpInterceptorFn = (req,next) =>{
  const tokenService = inject (TokenService);
  const authService  = inject(AuthService);
  const router       = inject(Router);
  const isBrowser    = isPlatformBrowser(inject(PLATFORM_ID));
  if(isAuthUrl(req.url)){
    return next(req);
  }

  const refreshAccessToken = () =>{
    refresh$ ??= authService.refreshToken().pipe(
      map((res) =>{
        if(res.status != '200'){
          throw new Error("Invalid refresh token ")
        }
        return res.data.accessToken;
      }),
      tap((token) => tokenService.setAccessToken(token)),
      catchError((err) =>{
        router.navigate(['/login']);
        return throwError(() => err);
      }),
      finalize(() =>(refresh$ = null)),
      shareReplay(1),
    );
    return refresh$;
  };

  const token = tokenService.getAccessToken();

  return next(token ? withToken(req, token):req).pipe(
    catchError((error:unknown) =>{
      if(isBrowser && error instanceof HttpErrorResponse && error.status === 401){
        return refreshAccessToken().pipe(
          switchMap((newToken) => next(withToken(req,newToken))),
        );
      }
      return throwError(() => error);
    })
  )

}
