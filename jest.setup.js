// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'

// Mock IndexedDB for tests
const mockIndexedDB = {
  open: jest.fn().mockResolvedValue({
    result: {
      createObjectStore: jest.fn(),
      transaction: jest.fn().mockReturnValue({
        objectStore: jest.fn().mockReturnValue({
          add: jest.fn(),
          put: jest.fn(),
          get: jest.fn(),
          getAll: jest.fn(),
          delete: jest.fn(),
          clear: jest.fn(),
          createIndex: jest.fn(),
        }),
      }),
    },
    transaction: {
      objectStore: jest.fn().mockReturnValue({
        add: jest.fn(),
        put: jest.fn(),
        get: jest.fn(),
        getAll: jest.fn(),
        delete: jest.fn(),
        clear: jest.fn(),
        createIndex: jest.fn(),
      }),
    },
  }),
}

Object.defineProperty(window, 'indexedDB', {
  writable: true,
  value: mockIndexedDB,
})

// Mock IDBRequest
global.IDBRequest = class IDBRequest {
  constructor() {
    this.result = null;
    this.error = null;
    this.readyState = 'done';
  }
}

// Mock IDBTransaction
global.IDBTransaction = class IDBTransaction {
  constructor() {
    this.mode = 'readonly';
    this.db = null;
    this.error = null;
  }
}

// Mock IDBObjectStore
global.IDBObjectStore = class IDBObjectStore {
  constructor() {
    this.name = '';
    this.keyPath = null;
    this.indexNames = [];
  }
}

// Mock IDBIndex
global.IDBIndex = class IDBIndex {
  constructor() {
    this.name = '';
    this.keyPath = null;
    this.objectStore = null;
  }
}

// Mock IDBDatabase
global.IDBDatabase = class IDBDatabase {
  constructor() {
    this.name = '';
    this.version = 1;
    this.objectStoreNames = [];
  }
}

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock AudioContext
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    createOscillator: jest.fn().mockReturnValue({
      connect: jest.fn(),
      start: jest.fn(),
      stop: jest.fn(),
      frequency: {
        setValueAtTime: jest.fn(),
      },
    }),
    createGain: jest.fn().mockReturnValue({
      connect: jest.fn(),
      gain: {
        setValueAtTime: jest.fn(),
        exponentialRampToValueAtTime: jest.fn(),
      },
    }),
    destination: {},
    currentTime: 0,
  })),
})

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  writable: true,
  value: {
    permission: 'granted',
    requestPermission: jest.fn().mockResolvedValue('granted'),
  },
})

// Mock service worker
Object.defineProperty(navigator, 'serviceWorker', {
  writable: true,
  value: {
    register: jest.fn().mockResolvedValue({}),
  },
})
