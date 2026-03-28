'use server';

import { ID, Query } from "node-appwrite";
import { createAdminClient, createSessionClient } from "../appwrite";
import { cookies } from "next/headers";
import { parseStringify } from "../utils";

const {
  APPWRITE_DATABASE_ID: DATABASE_ID,
  APPWRITE_USER_COLLECTION_ID: USER_COLLECTION_ID,
  APPWRITE_BANK_COLLECTION_ID: BANK_COLLECTION_ID,
} = process.env;

// ✅ GET USER INFO
export const getUserInfo = async ({ userId }: any) => {
  try {
    if (!userId) return null;

    const { database } = await createAdminClient();

    const user = await database.listDocuments(
      DATABASE_ID!,
      USER_COLLECTION_ID!,
      [Query.equal("userId", [userId])]
    );

    return parseStringify(user?.documents?.[0] || null);
  } catch (error) {
    console.log("GET USER INFO ERROR:", error);
    return null;
  }
};

// ✅ SIGN IN
export const signIn = async ({ email, password }: any) => {
  try {
    console.log("LOGIN ATTEMPT:", email, password);

    const { account } = await createAdminClient();

    const session = await account.createEmailPasswordSession(email, password);

    cookies().set("appwrite-session", session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    const user = await getUserInfo({ userId: session.userId });

    return parseStringify(user);
  } catch (error) {
    console.error("SIGN-IN ERROR:", error);
    throw error;
  }
};

// ✅ SIGN UP
export const signUp = async ({ password, ...userData }: any) => {
  const { email, firstName, lastName } = userData;

  try {
    const { account, database } = await createAdminClient();

    const newUserAccount = await account.create(
      ID.unique(),
      email,
      password,
      `${firstName} ${lastName}`
    );

    if (!newUserAccount) {
      throw new Error("Error creating user");
    }

    // ✅ Store only fields that definitely exist in your Appwrite users collection
    const newUser = await database.createDocument(
      DATABASE_ID!,
      USER_COLLECTION_ID!,
      ID.unique(),
      {
        firstName,
        lastName,
        email,
        userId: newUserAccount.$id,
      }
    );

    console.log("LOGIN AFTER SIGNUP:", email, password);

    const session = await account.createEmailPasswordSession(email, password);

    cookies().set("appwrite-session", session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });

    return parseStringify(newUser);
  } catch (error) {
    console.error("SIGN-UP ERROR:", error);
    throw error;
  }
};

// ✅ GET LOGGED IN USER
export const getLoggedInUser = async () => {
  try {
    const { account } = await createSessionClient();
    const user = await account.get();

    return parseStringify(user);
  } catch (error) {
    return null;
  }
};

// ✅ LOGOUT
export const logoutAccount = async () => {
  try {
    const { account } = await createSessionClient();

    cookies().delete("appwrite-session");
    await account.deleteSession("current");

    return true;
  } catch (error) {
    console.log("LOGOUT ERROR:", error);
    return false;
  }
};

// ✅ PLAID LINK TOKEN
export const createLinkToken = async (user: any) => {
  try {
    const { plaidClient } = await import('@/lib/plaid');

    const firstName = user?.firstName || user?.name || "User";
    const lastName = user?.lastName || "";

    const tokenParams = {
      user: {
        client_user_id: user?.$id || "test-user-id",
      },
      client_name: `${firstName} ${lastName}`.trim() || "Bank App",
      products: ['auth'],
      language: 'en',
      country_codes: ['US'],
    };

    const response = await plaidClient.linkTokenCreate(tokenParams);

    return parseStringify({ linkToken: response.data.link_token });
  } catch (error) {
    console.log("CREATE LINK TOKEN ERROR:", error);
    return null;
  }
}; 

// ✅ EXCHANGE PUBLIC TOKEN
export const exchangePublicToken = async ({ publicToken }: any) => {
  try {
    if (!publicToken) return null;

    const { plaidClient } = await import("@/lib/plaid");

    const response = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    return parseStringify(response.data);
  } catch (error) {
    console.error("EXCHANGE TOKEN ERROR:", error);
    return null;
  }
};

// ✅ GET BANKS
export const getBanks = async ({ userId }: any) => {
  try {
    if (!userId) return [];

    const { database } = await createAdminClient();

    const banks = await database.listDocuments(
      DATABASE_ID!,
      BANK_COLLECTION_ID!,
      [Query.equal("userId", [userId])]
    );

    return parseStringify(banks?.documents || []);
  } catch (error) {
    console.log("GET BANKS ERROR:", error);
    return [];
  }
};

// ✅ GET SINGLE BANK
export const getBank = async ({ documentId }: any) => {
  try {
    if (!documentId) return null;

    const { database } = await createAdminClient();

    const bank = await database.getDocument(
      DATABASE_ID!,
      BANK_COLLECTION_ID!,
      documentId
    );

    return parseStringify(bank);
  } catch (error) {
    console.log("GET BANK ERROR:", error);
    return null;
  }
};

// ✅ GET BANK BY ACCOUNT ID
export const getBankByAccountId = async ({ accountId }: any) => {
  try {
    if (!accountId) return null;

    const { database } = await createAdminClient();

    const banks = await database.listDocuments(
      DATABASE_ID!,
      BANK_COLLECTION_ID!,
      [Query.equal("accountId", [accountId])]
    );

    return parseStringify(banks?.documents?.[0] || null);
  } catch (error) {
    console.log("GET BANK BY ACCOUNT ID ERROR:", error);
    return null;
  }
};