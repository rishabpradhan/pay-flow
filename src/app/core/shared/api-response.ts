
export interface InputFieldErrors{
    field: string;
    message: string;
}

export interface ApiResponse<T>{
    code: string;
    status: string;
    message: string;
    correlationId: string;
    data: T;
    errors: InputFieldErrors[] | null;
    timeStamp: string
}

export interface GenericApiResponse<T>{
    code: string;
    status: string;
    message: string;
    data: T;
    errors: InputFieldErrors[] | null;
    timeStamp: string
}

export interface TokenResponse{
    accessToken: string;
    refreshToken:string;
    expiresIn: number;
    
}