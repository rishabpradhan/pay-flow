// to store only access token where as refresh token are stored in http only cookies

import { Injectable, signal } from "@angular/core";
import {TokenType} from "../auth-model"

@Injectable({
    providedIn: 'root'
})
export class TokenService{
    private readonly _accessToken = signal<string | null>(null);

    readonly accessToken = this._accessToken.asReadonly();

    setAccessToken(token: string | null): void{
        this._accessToken.set(token);
    }

    getAccessToken(): string| null{
        return this._accessToken();
        
    }

    isAuthenticated(): boolean{
        return this.getAccessToken() ! ==null;
    }

    
}