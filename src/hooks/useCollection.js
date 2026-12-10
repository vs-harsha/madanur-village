// src/hooks/useCollection.js
import { useEffect, useState } from "react";
import { ref, onValue, push, serverTimestamp, remove, set, update } from "firebase/database";
import { db } from "../firebase";

/**
 * Subscribe to a Firebase Realtime Database list node with add/delete helpers.
 */
export function useCollection(path) {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nodeRef = ref(db, path);
    const fallbackTimer = setTimeout(() => setLoading(false), 5000);
    const unsub = onValue(
      nodeRef,
      (snapshot) => {
        clearTimeout(fallbackTimer);
        const data = snapshot.val();
        if (data) {
          const list = Object.entries(data)
            .map(([id, val]) => ({ id, ...val }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setItems(list);
        } else {
          setItems([]);
        }
        setLoading(false);
      },
      (error) => {
        clearTimeout(fallbackTimer);
        console.error(`${path} read error:`, error.message);
        setItems([]);
        setLoading(false);
      }
    );
    return () => {
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, [path]);

  const addItem = (payload) =>
    push(ref(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
    });

  const updateItem = (id, payload) =>
    update(ref(db, `${path}/${id}`), payload);

  const deleteItem = (id) => remove(ref(db, `${path}/${id}`));

  return { items, loading, addItem, updateItem, deleteItem };
}

/**
 * Subscribe to a single Firebase Realtime Database object node with save helper.
 */
export function useObject(path) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nodeRef = ref(db, path);
    const fallbackTimer = setTimeout(() => setLoading(false), 5000);
    const unsub = onValue(
      nodeRef,
      (snapshot) => {
        clearTimeout(fallbackTimer);
        setData(snapshot.val() || null);
        setLoading(false);
      },
      (error) => {
        clearTimeout(fallbackTimer);
        console.error(`${path} read error:`, error.message);
        setData(null);
        setLoading(false);
      }
    );
    return () => {
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, [path]);

  const save = (payload) => set(ref(db, path), payload);

  return { data, loading, save };
}

/**
 * Compress a user-selected image file into a lightweight JPEG data URL.
 */
export function compressImageFile(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
