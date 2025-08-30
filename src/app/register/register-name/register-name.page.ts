import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RegistrationService } from 'src/app/services/registration.service';
import { IONIC_STANDALONE } from 'src/ionic-standalone';
import { AlertController } from '@ionic/angular';
import { Location } from '@angular/common';

@Component({
  selector: 'app-register-name',
  templateUrl: './register-name.page.html',
  styleUrls: ['./register-name.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, IONIC_STANDALONE],
})
export class RegisterNamePage {
  name = '';

  constructor(
    private router: Router,
    private location: Location,
    private registrationService: RegistrationService,
    private alertController: AlertController
  ) {}

  next() {
    if (!this.name.trim()) {
      this.showAlert('Please enter your name');
      return;
    }

    this.registrationService.setName(this.name.trim());
    this.router.navigateByUrl('/register-phone'); 
  }

  goBack() {
    this.router.navigateByUrl('/login'); 
  }

  async showAlert(message: string) {
    const alert = await this.alertController.create({
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}