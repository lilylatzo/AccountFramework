import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { RegistrationService } from 'src/app/services/registration.service';
import { IONIC_STANDALONE } from 'src/ionic-standalone';

@Component({
  selector: 'app-register-password',
  templateUrl: './register-password.page.html',
  styleUrls: ['./register-password.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, IONIC_STANDALONE],
})
export class RegisterPasswordPage {
  password = '';
  confirmPassword = '';

  constructor(
    private router: Router,
    private registrationService: RegistrationService,
    private alertController: AlertController,
  ) {}

  async setPassword() {
    if (!this.password || !this.confirmPassword) {
      await this.presentAlert('Please fill in both password fields.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      await this.presentAlert('Passwords do not match.');
      return;
    }

    if (!this.isPasswordStrong(this.password)) {
    await this.presentAlert(
      'Password must be at least 8 characters long, contain at least one uppercase letter, and one symbol.'
    );
    return;
  }

    this.registrationService.setPassword(this.password);

    try {
      await this.registrationService.registerUser().toPromise();
      await this.presentRegistrationAlert('You are now registered.');
    } catch (error) {
      await this.presentAlert('Registration failed. Please try again.');
    }
  }

  private isPasswordStrong(password: string): boolean {
    const hasUppercase = /[A-Z]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const isLongEnough = password.length >= 8;

    return hasUppercase && hasSymbol && hasNumber && isLongEnough;
  }

  async presentAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Notice',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

    async presentRegistrationAlert(message: string) {
    const alert = await this.alertController.create({
      header: 'Registration Complete',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  goBack() {
    this.router.navigateByUrl('/register-email');
  }
}
