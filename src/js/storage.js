const DB_NAME = "market-control-db";
const DB_VERSION = 1;
const STORE_NAME = "products";

export function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject("Erro ao abrir o banco de dados.");
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true
        });

        store.createIndex("name", "name", { unique: false });
        store.createIndex("category", "category", { unique: false });
        store.createIndex("market", "market", { unique: false });
        store.createIndex("date", "date", { unique: false });
      }
    };
  });
}

export async function getAllProducts() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Erro ao buscar produtos.");
    };
  });
}

export async function saveProduct(product) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(product);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Erro ao salvar produto.");
    };
  });
}

export async function updateProduct(product) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(product);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Erro ao atualizar produto.");
    };
  });
}

export async function deleteProduct(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(Number(id));

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject("Erro ao excluir produto.");
    };
  });
}

export async function clearProducts() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject("Erro ao limpar os dados.");
    };
  });
}