import { Injectable } from "@angular/core";
import {STORAGE_KEYS} from "./auth-model";

@Injectable({
    providedIn: 'root'
})

export class SessionService{
    private sessionStoragekey: string = STORAGE_KEYS.sessionActive;
    constructor(){

    }
    isActive(): boolean{
        return localStorage.getItem(this.sessionStoragekey) === 'true';
    }

    start(): void{
        localStorage.setItem(this.sessionStoragekey, 'true');
    }

    end(): void{
        localStorage.removeItem(this.sessionStoragekey);
    }
}