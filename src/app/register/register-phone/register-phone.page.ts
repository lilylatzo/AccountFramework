import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RegistrationService } from 'src/app/services/registration.service';
import { IONIC_STANDALONE } from 'src/ionic-standalone';

@Component({
  selector: 'app-register-phone',
  templateUrl: './register-phone.page.html',
  styleUrls: ['./register-phone.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, IONIC_STANDALONE],
})
export class RegisterPhonePage {
  phone = '';
  consentGiven: boolean = false;

  constructor(
    private router: Router,
    private registrationService: RegistrationService,
    private alertController: AlertController
  ) {}

  goBack() {
    this.router.navigateByUrl('/register-name');
  }

  async confirmPhone() {
    let trimmedPhone = this.phone.trim().replace(/\D/g, '');

    if (trimmedPhone.length === 10) {
      trimmedPhone = `+1${trimmedPhone}`;
    } else if (trimmedPhone.length === 11 && trimmedPhone.startsWith('1')) {
      trimmedPhone = `+${trimmedPhone}`;
    } else if (!trimmedPhone.startsWith('+1')) {
      await this.showAlert('Please enter a valid U.S. phone number.');
      return;
    }

    if (!trimmedPhone) {
      await this.showAlert('Please enter your phone number.');
      return;
    }

    const phoneRegex = /^\+?[0-9\s\-]{7,15}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      await this.showAlert('Please enter a valid phone number.');
      return;
    }

    const exists = await this.registrationService.phoneExists(trimmedPhone);
    if (exists) {
      await this.showAlert('This phone number is already registered. Please login or use a different number.');
      return;
    }

    this.registrationService.setPhone(trimmedPhone);

    try {
      await this.registrationService.sendPhoneConfirmationCode(trimmedPhone).toPromise();
      this.router.navigateByUrl('/register-email');
    } catch (error) {
      await this.showAlert('Failed to send confirmation code. Please try again.');
    }
  }

  async showAlert(message: string) {
    const alert = await this.alertController.create({
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
