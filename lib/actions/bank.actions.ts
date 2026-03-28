"use server";

import {
  CountryCode,
} from "plaid";

import { plaidClient } from "../plaid";
import { parseStringify } from "../utils";

import { getTransactionsByBankId } from "./transaction.actions";
import { getBanks, getBank } from "./user.actions";

// ✅ Get multiple bank accounts
export const getAccounts = async ({ userId }: getAccountsProps) => {
  try {
    const banks = await getBanks({ userId });

    if (!banks || banks.length === 0) {
      return parseStringify({ data: [], totalBanks: 0, totalCurrentBalance: 0 });
    }

    const accounts = await Promise.all(
      banks.map(async (bank: Bank) => {
        if (!bank?.accessToken) return null;

        try {
          const accountsResponse = await plaidClient.accountsGet({
            access_token: bank.accessToken,
          });

          const accountData = accountsResponse.data.accounts[0];

          const institution = await getInstitution({
            institutionId: accountsResponse.data.item.institution_id!,
          });

          return {
            id: accountData.account_id,
            availableBalance: accountData.balances.available || 0,
            currentBalance: accountData.balances.current || 0,
            institutionId: institution?.institution_id,
            name: accountData.name,
            officialName: accountData.official_name,
            mask: accountData.mask,
            type: accountData.type,
            subtype: accountData.subtype,
            appwriteItemId: bank.$id,
            shareableId: bank.shareableId,
          };
        } catch (err) {
          console.log("Account fetch error:", err);
          return null;
        }
      })
    );

    const validAccounts = accounts.filter(Boolean);

    const totalBanks = validAccounts.length;

    const totalCurrentBalance = validAccounts.reduce((total, account: any) => {
      return total + (account.currentBalance || 0);
    }, 0);

    return parseStringify({
      data: validAccounts,
      totalBanks,
      totalCurrentBalance,
    });
  } catch (error) {
    console.error("GET ACCOUNTS ERROR:", error);
    return parseStringify({ data: [], totalBanks: 0, totalCurrentBalance: 0 });
  }
};

// ✅ Get single bank account
export const getAccount = async ({ appwriteItemId }: getAccountProps) => {
  try {
    if (!appwriteItemId) throw new Error("Missing appwriteItemId");

    const bank = await getBank({ documentId: appwriteItemId });

    if (!bank || !bank.accessToken) {
      console.log("Bank not found or missing token");
      return null;
    }

    const accountsResponse = await plaidClient.accountsGet({
      access_token: bank.accessToken,
    });

    const accountData = accountsResponse.data.accounts[0];

    const transferTransactionsData = await getTransactionsByBankId({
      bankId: bank.$id,
    });

    const transferTransactions =
      transferTransactionsData?.documents?.map((t: Transaction) => ({
        id: t.$id,
        name: t.name,
        amount: t.amount,
        date: t.$createdAt,
        paymentChannel: t.channel,
        category: t.category,
        type: t.senderBankId === bank.$id ? "debit" : "credit",
      })) || [];

    const institution = await getInstitution({
      institutionId: accountsResponse.data.item.institution_id!,
    });

    const transactions =
      (await getTransactions({ accessToken: bank.accessToken })) || [];

    const account = {
      id: accountData.account_id,
      availableBalance: accountData.balances.available || 0,
      currentBalance: accountData.balances.current || 0,
      institutionId: institution?.institution_id,
      name: accountData.name,
      officialName: accountData.official_name,
      mask: accountData.mask,
      type: accountData.type,
      subtype: accountData.subtype,
      appwriteItemId: bank.$id,
    };

    const allTransactions = [...transactions, ...transferTransactions].sort(
      (a: any, b: any) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return parseStringify({
      data: account,
      transactions: allTransactions,
    });
  } catch (error) {
    console.error("GET ACCOUNT ERROR:", error);
    return null;
  }
};

// ✅ Get institution info
export const getInstitution = async ({
  institutionId,
}: getInstitutionProps) => {
  try {
    if (!institutionId) return null;

    const response = await plaidClient.institutionsGetById({
      institution_id: institutionId,
      country_codes: ["US"] as CountryCode[],
    });

    return parseStringify(response.data.institution);
  } catch (error) {
    console.error("GET INSTITUTION ERROR:", error);
    return null;
  }
};

// ✅ Get transactions
export const getTransactions = async ({
  accessToken,
}: getTransactionsProps) => {
  if (!accessToken) return [];

  let hasMore = true;
  let transactions: any[] = [];

  try {
    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token: accessToken,
      });

      const data = response.data;

      const newTransactions = data.added.map((transaction) => ({
        id: transaction.transaction_id,
        name: transaction.name,
        paymentChannel: transaction.payment_channel,
        type: transaction.payment_channel,
        accountId: transaction.account_id,
        amount: transaction.amount,
        pending: transaction.pending,
        category: transaction.category?.[0] || "",
        date: transaction.date,
        image: transaction.logo_url,
      }));

      transactions = [...transactions, ...newTransactions];
      hasMore = data.has_more;
    }

    return parseStringify(transactions);
  } catch (error) {
    console.error("GET TRANSACTIONS ERROR:", error);
    return [];
  }
};