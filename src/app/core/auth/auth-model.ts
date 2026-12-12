export interface SignupRequest {
    firstName: string;
    middleName: string;
    lastName: string;
    addressLine1: string;
    addressLine2: string;
    email: string;
    phoneNumber1: string;
    phoneNumber2: string
    password: string;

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

