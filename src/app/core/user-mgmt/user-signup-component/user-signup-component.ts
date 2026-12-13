import { Component, inject, signal } from '@angular/core';
import {ToastModule} from 'primeng/toast';
import {InputTextModule} from 'primeng/inputtext';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/auth-service';
import { MessageService } from 'primeng/api';
import { FormGroupComponent } from '../../shared/form-group-component/form-group-component';
import { RouterLink } from '@angular/router';
import { GenericApiResponse } from '../../shared/api-response';
import { TokenService } from '../../auth/token-service/token-service';
import { Router } from '@angular/router'

@Component({
  selector: 'app-user-signup-component',
  imports: [
    ReactiveFormsModule,
    ToastModule,
    InputTextModule,
    FormGroupComponent,
    RouterLink
],
  templateUrl: './user-signup-component.html',
  styleUrl: './user-signup-component.css',
  standalone: true
})
export class UserSignupComponent {

  readonly submitting = signal(false);
  //TODO: for mfa based authentication

  constructor(
    private readonly messageService : MessageService,
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ){

  }
  private router = inject(Router)
  

  private userForm = inject(FormBuilder)
  readonly form = this.userForm.group({
    firstName:['', Validators.required],
    middleName:[''],
    lastName:['', Validators.required],
    email:['',Validators.required, Validators.email],
    addressLine1:['',Validators.required],
    addressLine2:[''],
    phoneNumber1:['',Validators.required],
    phoneNumber2:[''],  
    password:['',Validators.required]
  })


  onSubmit():void{
    this.submitting.set(true);
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return ;

    }
    const request = this.form.getRawValue();
    this.authService.signUpRequest(request).subscribe({
      next:(response)=>{
        this.messageService.add({
          key:'success',
          severity:'success',
          summary:'Signed In',
          life:3000,
          detail:response.message
        });
        this.form.reset()
        this.submitting.set(false)
        this.tokenService.setAccessToken(response.data.accessToken);
        this.router.navigate(['/dashboard'])
      },
      error:(err)=>{
        this.submitting.set(false);
        let errorData = err.error as GenericApiResponse<null> | null ;
        const message = errorData?.message ?? 'Something went wrong'
        if(errorData?.errors){
          this.messageService.add({
            key:'error',
            severity:'error',
            summary:'failed',
            detail: message
          })
        } else{
          this.messageService.add({
            key:'error',
            severity:'error',
            summary:'Sign in failed',
            detail:'Failed to signin'
          })
        }
        this.submitting.set(false)
      }
    })
  }
  
}
