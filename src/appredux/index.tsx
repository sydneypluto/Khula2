import {createStore} from 'redux';
import rootReducer from './reducers';
import {persistStore, persistReducer} from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage for web
import createCompressor from 'redux-persist-transform-compress';
import {encryptTransform} from 'redux-persist-transform-encrypt';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: [
    'products',
    'subSubCategories',
    'depots',
    'quotes',
    'invoices',
    'purchaseOrders',
    'purchaseOrderStatuses',
    'programs', // <-- persist programs list
    'applications', // <-- persist applications state (new reducer)
    // 'createProgram',  // <-- persist create program slice if needed
  ],
  transforms: [
    createCompressor(),
    encryptTransform({
      secretKey: 'g]VHT*<spU2R.CGM2tTuK^.4Y.)Q8/L-',
      onError: function (error) {
        console.error('Error encrypting redux persist', error);
      },
    }),
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const STORE = createStore(persistedReducer);
export const PERSISTOR = persistStore(STORE);
