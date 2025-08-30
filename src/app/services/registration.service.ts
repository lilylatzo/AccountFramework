import { Injectable } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http'; 
import { Firestore, collection, serverTimestamp, query, where, limit, getDocs, doc, deleteDoc, setDoc,addDoc } from '@angular/fire/firestore';
import { getAuth, fetchSignInMethodsForEmail, createUserWithEmailAndPassword } from 'firebase/auth';

@Injectable({
  providedIn: 'root',
})
export class RegistrationService {
  private name: string = '';
  private email: string = '';
  private phone: string = '';
  private password: string = '';

  constructor(private firestore: Firestore, private http: HttpClient) {}

  setName(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  setEmail(email: string) {
    this.email = email;
  }

  getEmail(): string {
    return this.email;
  }

  setPhone(phone: string) {
    this.phone = phone;
  }

  getPhone(): string {
    return this.phone;
  }

  setPassword(password: string) {
    this.password = password;
  }

  getPassword(): string {
    return this.password;
  }

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  sendPhoneConfirmationCode(phone: string) {
    const confirmationCodesRef = collection(this.firestore, 'confirmationCodes');

    const q = query(confirmationCodesRef, where('phone', '==', phone));

    return from(getDocs(q)).pipe(
      switchMap(snapshot => {
        const deletes = snapshot.docs.map(docSnap => {
          const docRef = doc(this.firestore, 'confirmationCodes', docSnap.id);
          return deleteDoc(docRef);
        });
        return from(Promise.all(deletes));
      }),
      switchMap(() => {
        const code = this.generateCode();
        return from(addDoc(confirmationCodesRef, { phone, code }));
      })
    );
  }

  verifyPhoneConfirmationCode(phone: string, code: string): Observable<any> {
    const confirmationCodesRef = collection(this.firestore, 'confirmationCodes');
    const q = query(
      confirmationCodesRef,
      where('phone', '==', phone),
      where('code', '==', code),
      limit(1)
    );

    return from(getDocs(q)).pipe(
      switchMap(snapshot => {
        if (!snapshot.empty) {
          const docId = snapshot.docs[0].id;
          const docRef = doc(this.firestore, 'confirmationCodes', docId);
          return from(deleteDoc(docRef)).pipe(
            map(() => ({ success: true }))
          );
        } else {
          return of({ success: false, error: 'Invalid confirmation code' });
        }
      })
    );
  }

  private auth = getAuth();

  checkEmailExists(email: string): Promise<boolean> {
    return fetchSignInMethodsForEmail(this.auth, email)
      .then(methods => methods.length > 0)
      .catch(() => false);
  }

  async phoneExists(phone: string): Promise<boolean> {
    const usersRef = collection(this.firestore, 'users');
    const q = query(usersRef, where('phone', '==', phone));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  }

  async sendVerificationCode(): Promise<void> {
    const code = this.generateCode();
    const email = this.email;

    const confirmationCodesRef = collection(this.firestore, 'confirmationCodes');
    const q = query(confirmationCodesRef, where('email', '==', email));

    const snapshot = await getDocs(q);
    await Promise.all(snapshot.docs.map(docSnap => deleteDoc(doc(this.firestore, 'confirmationCodes', docSnap.id))));

    await addDoc(confirmationCodesRef, {
      email,
      code,
      timestamp: serverTimestamp(),
    });
  }

  async verifyEmailCode(email: string, code: string): Promise<{ success: boolean; message?: string }> {
    const confirmationCodesRef = collection(this.firestore, 'confirmationCodes');
    const q = query(
      confirmationCodesRef,
      where('email', '==', email),
      where('code', '==', code),
      limit(1)
    );

    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const docId = snapshot.docs[0].id;
      await deleteDoc(doc(this.firestore, 'confirmationCodes', docId));
      return { success: true };
    } else {
      return { success: false, message: 'Invalid or expired code' };
    }
  }

  resendEmailVerificationCode(email: string): Observable<{ success: boolean; message?: string }> {
    const code = this.generateCode();
    const confirmationCodesRef = collection(this.firestore, 'confirmationCodes');
    const q = query(confirmationCodesRef, where('email', '==', email));

    return from(getDocs(q)).pipe(
      switchMap(snapshot => {
        const deletes = snapshot.docs.map(docSnap =>
          deleteDoc(doc(this.firestore, 'confirmationCodes', docSnap.id))
        );
        return from(Promise.all(deletes));
      }),
      switchMap(() =>
        from(
          addDoc(confirmationCodesRef, {
            email,
            code,
            timestamp: serverTimestamp(),
          })
        )
      ),
      map(() => {
        return { success: true, message: 'Verification code re-sent' };
      })
    );
  }

  registerUser(): Observable<any> {
    const email = this.email;
    const password = this.password;
    const name = this.name;
    const phone = this.phone;

    return new Observable(observer => {
      createUserWithEmailAndPassword(this.auth, email, password)
        .then(async userCredential => {
          const user = userCredential.user;

          const userDocRef = doc(this.firestore, 'users', user.uid);
          await setDoc(userDocRef, {
            name: name,
            email: email,
            phone: phone,
            createdAt: serverTimestamp(),
          });

          observer.next({ success: true });
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        });
    });
  }
}
