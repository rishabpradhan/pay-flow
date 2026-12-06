import { Component, Input } from '@angular/core';
import { AbstractControl, Validators } from '@angular/forms';

const DEFAULT_ERRORS: Record<string,string> = {

  required: 'This field is required',
  email: 'Enter valid email',
  minLength: 'Value is too short',
  maxLength: 'Value is too long',
  pattern:'Invalid format'
}
@Component({
  selector: 'app-form-group-component',
  imports: [],
  standalone: true,
  templateUrl: './form-group-component.html',
  styleUrl: './form-group-component.css',
})
export class FormGroupComponent {
  
  @Input() label = '';

  @Input() for ='';

  @Input() control: AbstractControl | null = null

  @Input() hint = '';

  @Input() errorMessages: Record<string, string> ={};

  get isRequired():boolean{
    return !!this.control?.hasValidator(Validators.required) || !!this.control?.hasValidator(Validators.requiredTrue);
  }

  get showError():boolean{
    return !!this.control && this.control.invalid && (this.control.touched || this.control.dirty);
  }

  get errorText():string{
    const errors = this.control?.errors;
    if(!errors) return '';
    const keys = Object.keys(errors)[0];
    return this.errorMessages[keys] ?? DEFAULT_ERRORS[keys] ?? 'Invalid value.'
  }
}
