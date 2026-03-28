import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

const TransactionHistory = async ({ searchParams }: SearchParamProps) => {
  const id = searchParams?.id as string | undefined;
  const page = searchParams?.page as string | undefined;
  const currentPage = Number(page) || 1;

  const loggedIn = await getLoggedInUser();

  if (!loggedIn) {
    redirect('/sign-in');
  }

  const accounts = await getAccounts({
    userId: loggedIn.$id,
  });

  const accountsData = accounts?.data || [];
  const appwriteItemId = id || accountsData?.[0]?.appwriteItemId;

  let account = null;

  if (appwriteItemId) {
    account = await getAccount({ appwriteItemId });
  }

  const transactions = account?.transactions || [];

  return (
    <section className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
        <p className="text-sm text-gray-500">
          Gain insights and track your transactions over time.
        </p>
      </div>

      {!transactions.length ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-500">
          No transactions available.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Transaction</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Type</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Channel</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction: any, index: number) => (
                <tr key={transaction?.id || index} className="border-b last:border-b-0">
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {transaction?.name || 'Transaction'}
                  </td>
                  <td
                    className={`px-4 py-3 text-sm font-medium ${
                      transaction?.type === 'debit' ? 'text-red-500' : 'text-green-600'
                    }`}
                  >
                    ${transaction?.amount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {transaction?.type || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {transaction?.date || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {transaction?.paymentChannel || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {transaction?.category || 'General'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 text-sm text-gray-500">
        Current page: {currentPage}
      </div>
    </section>
  );
};

export default TransactionHistory;