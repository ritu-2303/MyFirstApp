import {
  getFirestore, collection, doc, onSnapshot, runTransaction,
  serverTimestamp, deleteField,
} from '@react-native-firebase/firestore';
import { auth } from '../config/firebase';
import { formatAddress } from '../utils/addressValidation';

const TEXT_FIELDS = [
  'fullName', 'phone', 'label', 'house', 'street', 'landmark',
  'city', 'state', 'postalCode', 'country',
];

function refs() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please log in again');
  const db = getFirestore();
  return {
    db,
    userRef: doc(db, 'users', uid),
    addresses: collection(db, 'users', uid, 'addresses'),
  };
}

// An id made before saving means a repeated save cannot create a duplicate.
export const newAddressId = () => doc(refs().addresses).id;

export function watchAddresses(onData, onError) {
  const { addresses } = refs();
  return onSnapshot(
    addresses,
    snapshot => onData(snapshot.docs.map(d => ({ ...d.data(), id: d.id }))),
    onError,
  );
}

export function watchDefaultAddressId(onData, onError) {
  return onSnapshot(
    refs().userRef,
    snapshot => onData(snapshot.data()?.defaultAddressId ?? null),
    onError,
  );
}

export async function saveAddress(id, form, makeDefault) {
  const { db, userRef, addresses } = refs();
  const addressRef = doc(addresses, id);
  const data = {};
  TEXT_FIELDS.forEach(key => {
    data[key] = String(form[key] ?? '').trim();
  });
  data.latitude = form.latitude;
  data.longitude = form.longitude;
  data.formattedAddress = formatAddress(data);

  await runTransaction(db, async transaction => {
    const existing = await transaction.get(addressRef);
    const user = await transaction.get(userRef);
    transaction.set(addressRef, {
      ...data,
      createdAt: existing.data()?.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (makeDefault || !user.data()?.defaultAddressId) {
      transaction.set(userRef, { defaultAddressId: id }, { merge: true });
    }
  });
}

export async function setDefaultAddress(id) {
  const { db, userRef, addresses } = refs();
  await runTransaction(db, async transaction => {
    const address = await transaction.get(doc(addresses, id));
    if (!address.exists()) throw new Error('This address no longer exists');
    transaction.set(userRef, { defaultAddressId: id }, { merge: true });
  });
}

export async function deleteAddress(id) {
  const { db, userRef, addresses } = refs();
  await runTransaction(db, async transaction => {
    const user = await transaction.get(userRef);
    if (user.data()?.defaultAddressId === id) {
      transaction.set(userRef, { defaultAddressId: deleteField() }, { merge: true });
    }
    transaction.delete(doc(addresses, id));
  });
}
