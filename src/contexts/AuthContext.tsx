import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { auth, db } from '../lib/firebase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  firebaseUser: FirebaseUser | null;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, firebaseUser: null });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fUser) => {
      setFirebaseUser(fUser);
      
      if (fUser) {
        // Sync user document
        const userDocRef = doc(db, 'users', fUser.uid);
        try {
          const userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
            const newUser: User = {
              uid: fUser.uid,
              phoneNumber: fUser.phoneNumber || '',
              displayName: fUser.displayName || fUser.email?.split('@')[0] || 'User',
              photoURL: fUser.photoURL || undefined,
              createdAt: Date.now(),
              isVerified: false,
              role: 'user',
              favorites: []
            };
            await setDoc(userDocRef, newUser);
            setUser(newUser);
          } else {
            // Set up listener for real-time updates (e.g. favorites)
            const unsubUser = onSnapshot(userDocRef, (doc) => {
              if (doc.exists()) {
                setUser(doc.data() as User);
              }
            }, (error) => {
              handleFirestoreError(error, OperationType.GET, `users/${fUser.uid}`);
            });
            return () => unsubUser();
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${fUser.uid}`);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, firebaseUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
