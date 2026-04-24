/**
 * Firestore Service
 * Uses Firebase Admin SDK with graceful fallback to in-memory store
 */

let db = null;
let useInMemory = false;
const inMemoryStore = {};

async function initFirestore() {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIRESTORE_EMULATOR_HOST) {
    console.warn('No Firebase credentials found, using in-memory store');
    useInMemory = true;
    return;
  }

  try {
    const admin = require('firebase-admin');
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId: process.env.GOOGLE_CLOUD_PROJECT || 'smart-venue-ai',
      });
    }
    db = admin.firestore();
    console.log('✅ Firestore connected');
  } catch (err) {
    console.warn('Firestore init failed, using in-memory store:', err.message);
    useInMemory = true;
  }
}

async function setDocument(collection, docId, data) {
  if (useInMemory || !db) {
    if (!inMemoryStore[collection]) inMemoryStore[collection] = {};
    inMemoryStore[collection][docId] = { ...data, _updatedAt: Date.now() };
    return;
  }
  await db.collection(collection).doc(docId).set(data, { merge: true });
}

async function getDocument(collection, docId) {
  if (useInMemory || !db) {
    return inMemoryStore[collection]?.[docId] || null;
  }
  const doc = await db.collection(collection).doc(docId).get();
  return doc.exists ? doc.data() : null;
}

async function getCollection(collection) {
  if (useInMemory || !db) {
    return Object.values(inMemoryStore[collection] || {});
  }
  const snapshot = await db.collection(collection).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function addDocument(collection, data) {
  if (useInMemory || !db) {
    if (!inMemoryStore[collection]) inMemoryStore[collection] = {};
    const id = `doc_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    inMemoryStore[collection][id] = { ...data, id, _createdAt: Date.now() };
    return id;
  }
  const ref = await db.collection(collection).add(data);
  return ref.id;
}

module.exports = { initFirestore, setDocument, getDocument, getCollection, addDocument };
