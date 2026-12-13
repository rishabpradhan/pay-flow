import { Component, inject } from '@angular/core';
import { EmailValidator, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { FormGroupComponent } from '../../shared/form-group-component/form-group-component';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../auth/auth-service';
import { LoginRequest } from '../../auth/auth-model';
import { GenericApiResponse } from '../../shared/api-response';
import { TokenService } from '../../auth/token-service/token-service';

@Component({
  selector: 'app-user-login-component',
  imports: [
    ReactiveFormsModule,
    ToastModule,
    InputTextModule,
    FormGroupComponent,
    RouterLink
  ],
  templateUrl: './user-login-component.html',
  styleUrl: './user-login-component.css',
})
export class UserLoginComponent {

  private messageService = inject(MessageService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private tokenService = inject(TokenService);

  readonly loginForm = this.fb.nonNullable.group({
    email:['',[Validators.required, Validators.email]],
    password:['',Validators.required]
  });

  login(){
    if(this.loginForm.invalid){
        this.loginForm.markAllAsTouched();
        return ;
    }

    const request : LoginRequest = this.loginForm.getRawValue();

    this.authService.loginRequest(request).subscribe({
      next:(response) =>{
        this.messageService.add({
          key:'success',
          severity:'success',
          summary:'login successfull',
          life: 3000,
          detail: response.message
        })
        if(response.status = '200'){
         this.tokenService.setAccessToken(response.data.accessToken);
        this.router.navigate(['/dashboard'])
        }

      },
      error:(err)=>{
        let errMessage = err.message as GenericApiResponse<null> | null;
        const message = errMessage?.message ?? 'Something went wrong'
        if(errMessage){
            this.messageService.add({
              key:'error',
              severity:'error',
              summary:'failed',
              detail:message,
              life:3000
            })
        } else{
          this.messageService.add({
            key:'error',
            severity:'error',
            summary:"error",
            detail:"failed to login",
            life:3000
          })
        }
      }
    })
  }
}
