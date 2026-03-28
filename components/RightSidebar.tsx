import Link from "next/link";

const RightSidebar = ({
  user,
  transactions,
  banks,
}: RightSidebarProps) => {
  const firstLetter =
    user?.firstName?.[0]?.toUpperCase() ||
    user?.name?.[0]?.toUpperCase() ||
    "U";

  const displayName =
    user?.firstName ||
    user?.name ||
    "User";

  const displayEmail = user?.email || "No Email";

  return (
    <aside className="right-sidebar">
      <section className="flex flex-col pb-8">
        <div className="profile-banner" />

        <div className="profile">
          <div className="profile-img">
            <span className="text-5xl font-bold text-blue-500">
              {firstLetter}
            </span>
          </div>

          <div className="profile-details">
            <h1 className="profile-name">{displayName}</h1>
            <p className="profile-email">{displayEmail}</p>
          </div>
        </div>
      </section>

      <section className="banks">
        <div className="flex w-full justify-between">
          <h2 className="header-2">My Banks</h2>
          <Link href="/my-banks" className="text-14 font-normal text-blue-500">
            View all
          </Link>
        </div>

        {banks && banks.length > 0 ? (
          <ul className="banks-list">
            {banks.slice(0, 2).map((bank: any, index: number) => (
              <li key={bank?.id || index} className="banks-item">
                <div className="flex flex-col">
                  <p className="text-16 font-semibold text-gray-900">
                    {bank?.name || "Bank Account"}
                  </p>
                  <p className="text-14 text-gray-500">
                    **** **** **** {bank?.mask || "0000"}
                  </p>
                </div>
                <p className="text-16 font-semibold text-gray-900">
                  ${bank?.currentBalance ?? 0}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-14 text-gray-500 mt-4">No bank accounts connected yet.</p>
        )}
      </section>

      <section className="transactions">
        <div className="flex w-full justify-between">
          <h2 className="header-2">Recent Transactions</h2>
        </div>

        {transactions && transactions.length > 0 ? (
          <ul className="transactions-list">
            {transactions.slice(0, 5).map((transaction: any, index: number) => (
              <li key={transaction?.id || index} className="transactions-item">
                <div className="flex flex-col">
                  <p className="text-14 font-semibold text-gray-900">
                    {transaction?.name || "Transaction"}
                  </p>
                  <p className="text-12 text-gray-500">
                    {transaction?.category || "General"}
                  </p>
                </div>
                <p
                  className={`text-14 font-semibold ${
                    transaction?.type === "debit"
                      ? "text-red-500"
                      : "text-green-500"
                  }`}
                >
                  {transaction?.type === "debit" ? "-" : "+"}$
                  {transaction?.amount ?? 0}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-14 text-gray-500 mt-4">No transactions available.</p>
        )}
      </section>
    </aside>
  );
};

export default RightSidebar;