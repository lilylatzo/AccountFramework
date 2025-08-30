import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { RegistrationService } from 'src/app/services/registration.service';
import { IONIC_STANDALONE } from 'src/ionic-standalone';

@Component({
  selector: 'app-register-email',
  templateUrl: './register-email.page.html',
  styleUrls: ['./register-email.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, IONIC_STANDALONE],
})
export class RegisterEmailPage {
  email = '';
  consentGiven = false;

  constructor(
    private router: Router,
    private registrationService: RegistrationService,
    private alertController: AlertController
  ) {}

  goBack() {
    this.router.navigateByUrl('/register-phone');
  }

  async confirmEmail() {
    const trimmedEmail = this.email.trim();

    if (!trimmedEmail) {
      await this.showAlert('Please enter your email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      await this.showAlert('Please enter a valid email address.');
      return;
    }

    try {
      const exists = await this.registrationService.checkEmailExists(trimmedEmail);
      if (exists) {
        await this.showAlert('This email address is already registered. Please use a different email or login.');
        return;
      }

      this.registrationService.setEmail(trimmedEmail);

      await this.registrationService.sendVerificationCode();

      this.router.navigateByUrl('/register-password');

    } catch (error) {
      await this.showAlert('Failed to send verification code. Please try again.');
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
