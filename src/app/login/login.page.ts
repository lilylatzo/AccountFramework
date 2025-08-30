import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { AlertController } from '@ionic/angular';
import { IONIC_STANDALONE } from 'src/ionic-standalone';
import { getFirestore } from "firebase/firestore";

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterModule,
    IONIC_STANDALONE
  ]
})
export class LoginPage implements OnInit {

  oAuth = getAuth();
  db = getFirestore();

  gEmail = ""
  gPassword = ""

  public alertButtons = [
    {
      text: 'Cancel'
    },
    {
      text: 'Reset',
      handler: (data: any) =>{
        this.resetPassword(data)
      }
    }
  ];
  
  public alertInputs = [
    {
      name: 'email',
      placeholder: 'Email',
      type: 'email'
    }
  ];

  constructor(
    private alertController: AlertController, 
    private router: Router,
  ) { }

  ngOnInit() { }

  async loginUser(){
    if (!this.gEmail || !this.gPassword) {
      this.presentAlert('All fields must be filled out.');
      return;
    }
  
    signInWithEmailAndPassword(this.oAuth, this.gEmail, this.gPassword)
      .then(async (userCredential) => {
        const user = userCredential.user;
  
        await user.reload();
  
        this.router.navigateByUrl('/tabs');
      })
      .catch((error) => {
        this.presentAlert(error.message);
      });
  }  

  resetPassword(data: any) {
    sendPasswordResetEmail(this.oAuth, data.email)
      .then(() => {
        this.presentAlert('We have sent you a link to your email.');
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        this.presentAlert(errorMessage);
      });
  }  

  async presentAlert(msg: string) {
    const alert = await this.alertController.create({
      message: msg,
      buttons: ['OK'],
    });
    alert.present();
  }
}