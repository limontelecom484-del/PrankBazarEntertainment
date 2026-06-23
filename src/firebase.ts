import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDFSHbEhK8WQz5TtTTygrcWgLR9Ai6BDLU",
  authDomain: "prank-bazar-entertainment.firebaseapp.com",
  projectId: "prank-bazar-entertainment",
  storageBucket: "prank-bazar-entertainment.firebasestorage.app",
  messagingSenderId: "158958668112",
  appId: "1:158958668112:web:78ee09d7a843f6646fc455",
  measurementId: "G-2X8QPFTTM4"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Auth and Database
export const db = getFirestore(app);
export const auth = getAuth(app);

// Error Handling block matching firebase-integration skill specifications
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
