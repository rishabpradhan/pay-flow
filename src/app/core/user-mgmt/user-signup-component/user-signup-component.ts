import { Component, inject, signal } from '@angular/core';
import {ToastModule} from 'primeng/toast';
import {InputTextModule} from 'primeng/inputtext';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/auth-service';
import { response, Router } from 'express';
import { MessageService } from 'primeng/api';
import { RouterLink } from '@angular/router';
import { FormGroupComponent } from '../../shared/form-group-component/form-group-component';
import { HttpErrorResponse } from '@angular/common/http';
import { error } from 'console';

@Component({
  selector: 'app-user-signup-component',
  imports: [
    ReactiveFormsModule,
    ToastModule,
    InputTextModule,
  ],
  templateUrl: './user-signup-component.html',
  styleUrl: './user-signup-component.css',
})
export class UserSignupComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject( Router);
  private readonly messageService = inject(MessageService);

  readonly submitting = signal(false);
  //TODO: for mfa based authentication

  userForm!:FormBuilder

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

  setRequest(){
    const userData = this.form.getRawValue();

  }

  onSubmit():void{
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return ;

    }

    this.submitting.set(true);
    this.authService.signUpRequest(this.setRequest()).subscribe({
      next:(response)=>{
        this.messageService.add({
          key:'success',
          severity:'success',
          summary:'Signed In',
          life:3000,
          detail:'User Signed Successfully'
        })
      },
      error:(err)=>{
        this.submitting.set(false);
        let errorData = err.error ;
        if(errorData){
          this.messageService.add({
            key:'error',
            severity:'error',
            summary:'failed',
            detail: errorData
          })
        } else{
          this.messageService.add({
            key:'error',
            severity:'error',
            summary:'Sign in failed',
            detail:'Failed to signin'
          })
        }
      }
    })
  }
  
}
