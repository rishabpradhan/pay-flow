export interface SignupRequest {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;

}

export interface LoginRequest{
    email: string;
    password: string;
}

export enum TokenType{
    accessToken = 'access',
    refreshToken = 'refresh',
    none = 'none'
}

export enum HttpMethod{
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE'   
}

export const STORAGE_KEYS = {
    sessionActive: 'session_active'
}

