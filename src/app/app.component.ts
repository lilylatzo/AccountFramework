import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, type Auth } from 'firebase/auth';
import { SplashScreen } from '@capacitor/splash-screen';
import { Capacitor } from '@capacitor/core';
import { environment } from 'src/environments/environment';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, HttpClientModule],
})
export class AppComponent {
  private firebaseApp = initializeApp(environment.firebase);
  private auth!: Auth;
  private currentUserId: string | null = null;

  constructor(private router: Router) {
    this.initFirebaseAuth(); 
  }

  async initFirebaseAuth() {
    if (Capacitor.isNativePlatform()) {
      this.auth = initializeAuth(this.firebaseApp, {
        persistence: indexedDBLocalPersistence
      });
    } else {
      this.auth = getAuth(this.firebaseApp);
      await this.auth.setPersistence(browserLocalPersistence);
    }

    onAuthStateChanged(this.auth, (user) => {
      this.router.navigateByUrl('/tabs');
      this.initFirebaseMessaging();
      SplashScreen.hide();
    });
  }

  async initFirebaseMessaging() {
    try {
      const permissionResult = await FirebaseMessaging.requestPermissions();

      if (permissionResult.receive === 'granted') {
        const tokenResult = await FirebaseMessaging.getToken();

        if (tokenResult.token && this.currentUserId !== null) {
          await this.sendTokenToServer(tokenResult.token, this.currentUserId);
        }

        FirebaseMessaging.addListener('tokenReceived', (token: { token: string }) => {
          // Update token on server
        });

        FirebaseMessaging.addListener('notificationReceived', (notification: any) => {
          // Handle foreground notification
        });

        FirebaseMessaging.addListener('notificationActionPerformed', (action: any) => {
          // Handle action tap
        });
      }
    } catch (error) {
      throw error;
    }
  }

  private async sendTokenToServer(token: string, userId: string) {
    try {
      const db = getFirestore();
      const userDocRef = doc(db, 'users', userId);

      await updateDoc(userDocRef, {
        fcmToken: token,
        tokenUpdatedAt: new Date()
      });
    } catch (error) {
      throw error;
    }
  }
}
