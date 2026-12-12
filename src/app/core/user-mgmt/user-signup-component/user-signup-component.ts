import { Component, inject, signal } from '@angular/core';
import {ToastModule} from 'primeng/toast';
import {InputTextModule} from 'primeng/inputtext';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/auth-service';
import { response, Router } from 'express';
import { MessageService } from 'primeng/api';
import { FormGroupComponent } from '../../shared/form-group-component/form-group-component';
import { RouterLink } from '@angular/router';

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
  ){

  }
  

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
          detail:response.message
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
