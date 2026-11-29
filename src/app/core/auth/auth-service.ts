import { inject, Injectable } from "@angular/core";
import {TokenService} from "../auth/token-service/token-service"
import {environment} from "../environment/environment";
import { HttpClient } from "@angular/common/http";
import { LoginRequest, SignupRequest } from "./auth-model";
import { Observable, tap } from "rxjs";
import {  GenericApiResponse, TokenResponse } from "../shared/api-response";
import { Apiendpoints } from "../shared/api-endpoints";

@Injectable({
    providedIn: 'root'
})
export class AuthService{
    private readonly apiUrl : string = environment.apiUrl;
    private readonly http = inject(HttpClient);
    private readonly tokenService = inject(TokenService);
    private readonly apiEndpoints =  Apiendpoints;

   signUpRequest(request: SignupRequest): Observable<GenericApiResponse<TokenResponse>>{
    return this.http.post<GenericApiResponse<TokenResponse>>(`${this.apiUrl}/${this.apiEndpoints.signup}`, request,{
        withCredentials: true
    })
    .pipe(tap((res) => this.tokenService.setAccessToken(res.data.accessToken)));

   }

   loginRequest(request: LoginRequest): Observable<GenericApiResponse<TokenResponse>>{
    return this.http.post<GenericApiResponse<TokenResponse>>(`${this.apiUrl}/${this.apiEndpoints.login}`, request ,{
        withCredentials: true
    })
    .pipe(tap((res => this.tokenService.setAccessToken(res.data.accessToken))));

   }

   refreshToken():Observable<GenericApiResponse<TokenResponse>>{
    return this.http.post<GenericApiResponse<TokenResponse>>(`${this.apiUrl}/${this.apiEndpoints.refreshToken}`,{}, {
        withCredentials: true
    })
    .pipe(tap((res => this.tokenService.setAccessToken(res.data.accessToken))));
   }

   logout(): Observable<void>{
    return this.http.post<void>(`${this.apiUrl}/${this.apiEndpoints.logout}`,{})
    .pipe(tap((res =>this.tokenService.setAccessToken(null))));
   }

}