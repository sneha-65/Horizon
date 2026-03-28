'use client';

import { useRouter, useSearchParams } from 'next/navigation';

interface BankDropdownProps {
  accounts?: any[];
  setValue?: (name: string, value: string) => void;
  otherStyles?: string;
}

const BankDropdown = ({
  accounts = [],
  setValue,
  otherStyles = '',
}: BankDropdownProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedIdFromUrl = searchParams.get('id');

  const selected =
    accounts.find((acc) => acc?.appwriteItemId === selectedIdFromUrl) ||
    accounts[0] ||
    null;

  const handleChange = (value: string) => {
    if (setValue) {
      setValue('senderBank', value);
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set('id', value);
    router.push(`?${params.toString()}`);
  };

  if (!accounts.length) {
    return (
      <div className={`w-full rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 ${otherStyles}`}>
        No bank accounts available
      </div>
    );
  }

  return (
    <select
      className={`w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none ${otherStyles}`}
      value={selected?.appwriteItemId || ''}
      onChange={(e) => handleChange(e.target.value)}
    >
      {accounts.map((acc, i) => (
        <option key={acc?.appwriteItemId || i} value={acc?.appwriteItemId || ''}>
          {acc?.name || 'Bank'} {acc?.mask ? `(...${acc.mask})` : ''}
        </option>
      ))}
    </select>
  );
};

export default BankDropdown;