import {initializeApp} from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {Note, UserProfile} from '../types/note';
import {normalizeNote} from '../utils/notes';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/gmail.send');

// Cache Gmail OAuth access token strictly in memory (never in localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;

export function getGmailAccessToken(): string | null {
  return cachedGmailAccessToken;
}

export function clearGmailAccessToken(): void {
  cachedGmailAccessToken = null;
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore appears offline. Check Firebase configuration.');
    }
  }
}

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
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedGmailAccessToken = credential?.accessToken ?? null;
  return {
    user: result.user,
    accessToken: cachedGmailAccessToken,
  };
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string,
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName.trim().slice(0, 100);
  if (cleanName) {
    await updateProfile(result.user, {displayName: cleanName});
  }
  await sendEmailVerification(result.user);
  return result.user;
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Bạn chưa đăng nhập.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function signOutUser(): Promise<void> {
  cachedGmailAccessToken = null;
  await signOut(auth);
}

export async function loadUserProfile(user: User): Promise<UserProfile | null> {
  if (!user.emailVerified) return null;
  const path = `users/${user.uid}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid, 'private', 'profile'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || user.uid),
      displayName: String(data.displayName || user.displayName || 'Người dùng'),
      email: String(data.email || user.email || ''),
      reminderEmail: String(data.reminderEmail || user.email || ''),
      emailRemindersEnabled: Boolean(data.emailRemindersEnabled),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(
  user: User,
  partial: Partial<Pick<UserProfile, 'displayName' | 'reminderEmail' | 'emailRemindersEnabled'>>,
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');
  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: (partial.displayName || user.displayName || user.email?.split('@')[0] || 'Người dùng').slice(0, 100),
        email: (user.email || '').slice(0, 200),
        reminderEmail: (partial.reminderEmail || user.email || '').slice(0, 200),
        emailRemindersEnabled: partial.emailRemindersEnabled ?? true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: (
          partial.displayName ??
          existingSnap.data().displayName ??
          user.displayName ??
          'Người dùng'
        ).slice(0, 100),
        email: (user.email || existingSnap.data().email || '').slice(0, 200),
        reminderEmail: (
          partial.reminderEmail ??
          existingSnap.data().reminderEmail ??
          user.email ??
          ''
        ).slice(0, 200),
        emailRemindersEnabled:
          partial.emailRemindersEnabled ?? existingSnap.data().emailRemindersEnabled ?? true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserNotes(
  userId: string,
  onNotes: (notes: Note[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const path = `users/${userId}/notes`;
  const q = query(
    collection(db, 'users', userId, 'notes'),
    where('ownerId', '==', userId),
    orderBy('id', 'desc'),
    limit(200),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const parsed = snapshot.docs.map((d) => normalizeNote(d.data()));
      onNotes(parsed);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function saveNoteToFirestore(userId: string, note: Note): Promise<void> {
  const docId = String(note.id);
  const path = `users/${userId}/notes/${docId}`;
  const ref = doc(db, 'users', userId, 'notes', docId);
  try {
    const snap = await getDoc(ref);
    const sanitized = normalizeNote(note);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: sanitized.id,
        ownerId: userId,
        title: sanitized.title,
        type: sanitized.type,
        content: sanitized.content,
        url: sanitized.url,
        tags: sanitized.tags.slice(0, 10),
        date: sanitized.date,
        reminder: sanitized.reminder,
        reminderTime: sanitized.reminderTime,
        reminderEmailSent: sanitized.reminderEmailSent,
        aiSummary: sanitized.aiSummary,
        isPinned: sanitized.isPinned,
        color: sanitized.color,
        clientCreatedAt: sanitized.createdAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: sanitized.title,
        type: sanitized.type,
        content: sanitized.content,
        url: sanitized.url,
        tags: sanitized.tags.slice(0, 10),
        date: sanitized.date,
        reminder: sanitized.reminder,
        reminderTime: sanitized.reminderTime,
        reminderEmailSent: sanitized.reminderEmailSent,
        aiSummary: sanitized.aiSummary,
        isPinned: sanitized.isPinned,
        color: sanitized.color,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNoteFromFirestore(userId: string, noteId: number): Promise<void> {
  const docId = String(noteId);
  const path = `users/${userId}/notes/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'notes', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchDeleteAllUserNotes(userId: string, noteIds: number[]): Promise<void> {
  const path = `users/${userId}/notes`;
  try {
    const chunks: number[][] = [];
    for (let i = 0; i < noteIds.length; i += 400) {
      chunks.push(noteIds.slice(i, i + 400));
    }
    for (const chunk of chunks) {
      const batch = writeBatch(db);
      chunk.forEach((id) => {
        batch.delete(doc(db, 'users', userId, 'notes', String(id)));
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
