import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class Alert {

  constructor() { }

  public showAlert(title: string, text: string, icon: 'success' | 'error' | 'warning' | 'info' | 'question') {
    Swal.fire({
      title: title, 
      text: text, 
      icon: icon, 
      confirmButtonText: 'OK' 
    });
  }

  public async showConfirmation(title: string, text: string, icon: 'success' | 'error' | 'warning' | 'info' | 'question'): Promise<boolean> {
    return Swal.fire({
      title: title, 
      text: text, 
      icon: icon, 
      showCancelButton: true, 
      confirmButtonText: 'Yes', 
      cancelButtonText: 'No'
    }).then((result) => {
      return result.isConfirmed; 
    });
  }

  public showToast(title: string, icon: 'success' | 'error' | 'warning' | 'info' | 'question') {
    Swal.fire({
      title: title, 
      icon: icon, 
      toast: true, 
      position: 'top-end', 
      showConfirmButton: false, 
      timer: 3000 
    });
  }
}
