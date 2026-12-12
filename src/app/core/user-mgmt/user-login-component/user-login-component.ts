import { Component, inject, Inject } from '@angular/core';
import { EmailValidator, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { FormGroupComponent } from '../../shared/form-group-component/form-group-component';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../auth/auth-service';
import { LoginRequest } from '../../auth/auth-model';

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
      },
      error:(err)=>{
        let errMessage = err.message
        if(errMessage){
            this.messageService.add({
              key:'error',
              severity:'error',
              summary:'failed',
              detail:errMessage,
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
