import 'react-native-url-polyfill/auto';
import { Account, Client, ID, Query, Storage, TablesDB } from 'react-native-appwrite';

const endpoint =
  process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? 'https://cloud.appwrite.io/v1';
const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? '';

export const APPWRITE_CONFIG = {
  endpoint,
  projectId,
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? 'aya_uma_db',
  bucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID ?? 'craft-images',
  tables: {
    profiles: 'profiles',
    products: 'craft_products',
    rooms: 'chat_rooms',
    messages: 'messages',
  },
};

export const appwriteClient = new Client()
  .setEndpoint(APPWRITE_CONFIG.endpoint)
  .setProject(APPWRITE_CONFIG.projectId);

export const appwriteAccount = new Account(appwriteClient);
export const appwriteTables = new TablesDB(appwriteClient);
export const appwriteStorage = new Storage(appwriteClient);

export { ID, Query };