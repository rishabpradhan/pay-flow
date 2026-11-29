import { HttpClient, HttpErrorResponse, HttpEvent, HttpHandler, HttpHandlerFn, HttpInterceptor, HttpInterceptorFn, HttpRequest } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import {TokenService} from "../auth/token-service/token-service";
import {AuthService} from "../auth/auth-service"
import { BehaviorSubject, catchError, filter, finalize, map, Observable, shareReplay, switchMap, take, tap, throwError } from "rxjs";
import { Router } from "express";
import { symlink } from "fs";



// let isRefreshing = false;
// const refreshToken = new BehaviorSubject<string | null>(null);
// export class AuthInterceptor implements HttpInterceptor{
//     private readonly tokenService = inject(TokenService);
//     private readonly authService = inject(AuthService);
//     private readonly httpClient = inject(HttpClient);
//     private readonly router = inject(Router);

//     constructor(){}

//     intercept(req: HttpRequest<any>, next:HttpHandler): Observable<HttpEvent<unknown>>{
//         const authEndpoint = req.url.includes("/api/v1/signup") || req.url.includes("/api/v1/signin") 
//         || req.url.includes("/api/v1/refresh");

//         const token = this.tokenService.getAccessToken();
//         const authRequest = token && !authEndpoint ?  req.clone({
//             setHeaders:{
//                 Authorization: `Bearer ${token}`
//             }
//         }) : req;

//         return next.handle(authRequest).pipe(catchError((error: unknown) =>{
//             if(!(error instanceof HttpErrorResponse || error.status !== 401 || authEndpoint)){
//                     return throwError(() => error);
//             }
//             this.handle401(req, next, this.authService, this.tokenService, this.router);
//         }));
//     }

//      handle401(req: HttpRequest<any>, next:HttpHandler, authService: AuthService, tokenStore: TokenService, router: Router): Observable<HttpEvent<unknown>>{
//         if(!isRefreshing){
//             isRefreshing = true;
//             refreshToken.next(null);

//             return authService.refreshToken().pipe(
//                 switchMap((res:any) =>{
//                     isRefreshing = false;
//                     if(res.status === 200){
//                       refreshToken.next(res.data.refreshToken);
//                       return next(req.clone({
//                         setHeaders:{
//                             Authorization: `Bearer ${res.accessToken}`
//                         }
//                       }))
//                     }
//                     else{
//                         catchError((error) => {
//                             isRefreshing = false;
//                             tokenStore.setAccessToken(null);
//                             router.navigate(['/login']);
//                             return throwError(() => error);
//                         })
//                     }
//                 })
//             )
//         }

//         return refreshToken.pipe(
//             filter((token): token is string => token !== null),
//             take(1),
//             switchMap((token) => next(req.clone({
//                 setHeaders:{
//                     Authorization: `Bearer ${token}`
//                 }
//             })))
//         );

//     }
// }


// better approach by using observable than behavior subject

const AuthEnpoints = ["/api/v1/signup", "/api/v1/signin", "/api/v1/refresh"];
const isAuthUrl = (url: string) => AuthEnpoints.some((u) => url.includes(u));

const withToken = (req: HttpRequest<unknown>, token: string): HttpRequest<unknown> => {
   return  req.clone({
        setHeaders: {
            Authorization : `Bearer ${token}`
        }
    });
}

let refresh$: Observable<string> | null = null; 

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
    const tokenService = inject(TokenService)
    const authService = inject(AuthService);
    const router = inject(Router);

    if(isAuthUrl(req.url)){
        return next(req);
    }

    const accessToken = tokenService.getAccessToken();
    const authReq = accessToken ? withToken(req, accessToken): req;

    return next(authReq).pipe(
        catchError((error: unknown) => {
            if(error instanceof HttpErrorResponse && error.status === 401){
                return refreshAndRetry(req, next);
            } else{
                return throwError(() => error);
            }
        })
    )
    
function refreshAndRetry(original: HttpRequest<unknown>, handler: HttpHandlerFn) {
    if (!refresh$) {
      refresh$ = authService.refreshToken().pipe(
        map((res) => {
          if (res.status !== '200' ) {
            throw new Error('Token refresh failed');
          }
          return res.data;
        }),
        tap((data) => {
          tokenService.setAccessToken(data.accessToken);
        }),
        map((data) => data.accessToken),
        catchError((err) => {
          router.navigate(['/login']);
          return throwError(() => err);
        }),
        finalize(() => (refresh$ = null)), // always reset, success or failure
        shareReplay(1),
      );
    }

    return refresh$.pipe(
      switchMap((newToken) => handler(withToken(original, newToken))),
    );
  }
}

