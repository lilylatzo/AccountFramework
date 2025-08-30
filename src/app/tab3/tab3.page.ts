import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IONIC_STANDALONE } from 'src/ionic-standalone';
import { Router, RouterModule } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { getAuth, onAuthStateChanged, updateEmail, reauthenticateWithCredential, EmailAuthProvider, updatePassword, deleteUser, signOut } from "firebase/auth";
import { Preferences } from '@capacitor/preferences';
import { RegistrationService } from 'src/app/services/registration.service';
import { Firestore, doc, query, collection, where, getDocs, deleteDoc , updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IONIC_STANDALONE,
    RouterModule
  ]
})
export class Tab3Page implements OnInit {
  isLoggedIn = false;

  constructor(
    private alertController: AlertController,
    private firestore: Firestore,
    private registrationService: RegistrationService,
    private router: Router
  ) { }

  ngOnInit() {
    this.checkAuthStatus();
  }

  checkAuthStatus() {
    const auth = getAuth();
    onAuthStateChanged(auth, (user) => {
      this.isLoggedIn = !!user;
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  goToRegister() {
    this.router.navigate(['/register-name']);
  }

  newName: string = '';
  newPhoneNumber: string = '';

  async onChangeName() {
    const alert = await this.alertController.create({
      header: 'Change Name',
      inputs: [
        {
          name: 'newName',
          type: 'text',
          placeholder: 'Enter new name'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Submit',
          handler: async (data) => {
            const { newName } = data;
            const auth = getAuth();
            const user = auth.currentUser;

            if (!user) {
              this.showErrorAlert('No user is currently signed in.');
              return false;
            }

            if (!newName) {
              this.showErrorAlert('Name cannot be empty.');
              return false;
            }

            try {
              const userDocRef = doc(this.firestore, 'users', user.uid);
              await updateDoc(userDocRef, { name: newName });

              this.showSuccessAlert('Name updated successfully.');
              return true;
            } catch (err) {
              this.showErrorAlert('Failed to update name: ' + (err as any)?.message);
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async onChangeEmail() {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      this.showErrorAlert('No user signed in.');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Change Email',
      inputs: [
        { name: 'newEmail', type: 'email', placeholder: 'Enter new email' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Send Code',
          handler: async (data) => {
            const { newEmail } = data;

            if (!newEmail) {
              this.showErrorAlert('Email cannot be empty.');
              return false;
            }

            const emailExists = await this.registrationService.checkEmailExists(newEmail);
            if (emailExists) {
              this.showErrorAlert('This email is already in use.');
              return false;
            }

            try {
              this.registrationService.setEmail(newEmail);
              await this.registrationService.sendVerificationCode();

              await this.promptEmailCodeVerification(newEmail);

              return true;
            } catch (error) {
              this.showErrorAlert('Failed to send code: ' + (error as any)?.message);
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async promptEmailCodeVerification(newEmail: string) {
    const auth = getAuth();
    const user = auth.currentUser;

    const alert = await this.alertController.create({
      header: 'Enter Verification Code',
      subHeader: `A verification code was sent to ${newEmail}`,
      inputs: [
        { name: 'code', type: 'text', placeholder: '6-digit code' },
        { name: 'password', type: 'password', placeholder: 'Your password' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Verify',
          handler: async (data) => {
            const { code, password } = data;

            if (!code || !password) {
              this.showErrorAlert('Both code and password are required.');
              return false; 
            }

            try {
              const result = await this.registrationService.verifyEmailCode(newEmail, code);
              if (!result.success) {
                this.showErrorAlert(result.message || 'Invalid verification code.');
                return false;
              }

              const credential = EmailAuthProvider.credential(user?.email || '', password);

              try {
                await reauthenticateWithCredential(user!, credential);
              } catch (reauthError) {
                this.showErrorAlert('Incorrect password. Please try again.');
                return true;
              }

              await updateEmail(user!, newEmail);

              const userRef = doc(this.firestore, 'users', user!.uid);
              await updateDoc(userRef, { email: newEmail });

              this.showSuccessAlert('Email updated successfully.');
              return true;
            } catch (error) {
              this.showErrorAlert('Failed to verify or update email: ' + (error as any)?.message);
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async onChangePhone() {
    const alert = await this.alertController.create({
      header: 'Change Phone Number',
      inputs: [
        { name: 'newPhone', type: 'tel', placeholder: 'Enter new phone number' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Send Code',
          handler: async (data) => {
            let { newPhone } = data;

            if (!newPhone) {
              this.showErrorAlert('Phone number cannot be empty.');
              return false;
            }

            newPhone = newPhone.trim().replace(/\D/g, '');

            if (newPhone.length === 10) {
              newPhone = `+1${newPhone}`;
            } else if (newPhone.length === 11 && newPhone.startsWith('1')) {
              newPhone = `+${newPhone}`;
            } else if (!newPhone.startsWith('+1')) {
              this.showErrorAlert('Please enter a valid U.S. phone number.');
              return false;
            }

            const phoneRegex = /^\+?[0-9]{11}$/; 
            if (!phoneRegex.test(newPhone)) {
              this.showErrorAlert('Please enter a valid phone number.');
              return false;
            }

            try {
              const exists = await this.registrationService.phoneExists(newPhone);
              if (exists) {
                this.showErrorAlert('This phone number is already registered. Please use a different number.');
                return false;
              }
              await this.registrationService.sendPhoneConfirmationCode(newPhone).toPromise();
              await this.promptPhoneCodeVerification(newPhone);
              return true;
            } catch (error) {
              this.showErrorAlert('Failed to send code: ' + (error as any)?.message);
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async promptPhoneCodeVerification(newPhone: string) {
    const alert = await this.alertController.create({
      header: 'Enter Verification Code',
      subHeader: `A verification code was sent to ${newPhone}`,
      inputs: [
        { name: 'code', type: 'text', placeholder: '6-digit code' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Verify',
          handler: async (data) => {
            const { code } = data;

            try {
              const result = await this.registrationService
                .verifyPhoneConfirmationCode(newPhone, code)
                .toPromise();

              if (result.success) {
                const auth = getAuth();
                const user = auth.currentUser;

                if (!user) {
                  this.showErrorAlert('User not logged in.');
                  return false;
                }

                const userRef = doc(this.firestore, 'users', user.uid);
                await updateDoc(userRef, { phone: newPhone });
                this.showSuccessAlert('Phone number updated.');
                return true;
              } else {
                this.showErrorAlert(result.error || 'Invalid confirmation code.');
                return false;
              }
            } catch (error) {
              this.showErrorAlert('Failed to verify code: ' + (error as any)?.message);
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  async onChangePassword() {
    const alert = await this.alertController.create({
      header: 'Change Password',
      inputs: [
        {
          name: 'currentPassword',
          type: 'password',
          placeholder: 'Current Password'
        },
        {
          name: 'newPassword',
          type: 'password',
          placeholder: 'New Password'
        },
        {
          name: 'confirmNewPassword',
          type: 'password',
          placeholder: 'Confirm New Password'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Submit',
          handler: async (data) => {
            const { currentPassword, newPassword, confirmNewPassword } = data;
  
            const auth = getAuth();
            const user = auth.currentUser;
  
            if (!user) {
              this.showErrorAlert('No user is currently signed in.');
              return false; 
            } 

            if (!currentPassword || !newPassword || !confirmNewPassword) {
              this.showErrorAlert('All fields must be filled out.');
              return false; 
            }

            if (newPassword !== confirmNewPassword) {
              this.showErrorAlert('New password and confirmation do not match.');
              return false; 
            }
  
            try {
              const credential = EmailAuthProvider.credential(user.email || '', currentPassword);
              await reauthenticateWithCredential(user, credential);
  
              await updatePassword(user, newPassword);
              this.showSuccessAlert('Password updated successfully.');
              return true; 
            } catch (error) {
              this.showErrorAlert('Failed to update password: ' + (error instanceof Error ? error.message : 'Unknown error'));
              return false; 
            }
          }
        }
      ]
    });
  
    await alert.present();
  }  

  async onDeleteAccount() {
    const alert = await this.alertController.create({
      header: 'Delete Account',
      message: 'Please enter your password to confirm account deletion.',
      inputs: [
        {
          name: 'password',
          type: 'password',
          placeholder: 'Your Password'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            return false;
          }
        },
        {
          text: 'Delete',
          handler: async (data) => {
            const { password } = data;

            if (!password) {
              this.showErrorAlert('Password is required.');
              return false;
            }

            const auth = getAuth();
            const user = auth.currentUser;

            if (!user) {
              this.showErrorAlert('No user is currently signed in.');
              return false; 
            }

            try {
              const credential = EmailAuthProvider.credential(user.email || '', password);
              await reauthenticateWithCredential(user, credential);

              const userDocRef = doc(this.firestore, 'users', user.uid);
              await deleteDoc(userDocRef);

              await deleteUser(user);

              this.showSuccessAlert('Account deleted successfully.');
              this.router.navigate(['/tabs/tab3']); 
              return true;  
            } catch (error) {
              this.showErrorAlert('Failed to delete account: ' + ((error as any)?.message || 'Unknown error'));
              return false;
            }
          }
        }
      ]
    });

    await alert.present();
  }

  onLogout() {
    const auth = getAuth();
    signOut(auth)
      .then(() => {
        Preferences.remove({ key: 'isLoggedIn' });
      })
      .catch((error) => {
        throw error;
      });
  }

  async loadAccount() {
    const auth = getAuth();
    const user = auth.currentUser;
  }

  async showErrorAlert(message: string) {
    const errorAlert = await this.alertController.create({
      header: 'Error',
      message,
      buttons: ['OK']
    });
    await errorAlert.present();
  }

  async showSuccessAlert(message: string) {
    const successAlert = await this.alertController.create({
      header: 'Success',
      message,
      buttons: ['OK']
    });
    await successAlert.present();
  }
}