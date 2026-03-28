'use client';

import { logoutAccount } from '@/lib/actions/user.actions';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React from 'react';

interface FooterProps {
  user?: {
    firstName?: string;
    email?: string;
  };
  type?: 'mobile' | 'desktop';
}

const Footer = ({ user, type = 'desktop' }: FooterProps) => {
  const router = useRouter();

  const handleLogOut = async () => {
    try {
      await logoutAccount();
      router.push('/sign-in');
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <footer className="footer">
      {/* USER INITIAL */}
      <div className={type === 'mobile' ? 'footer_name-mobile' : 'footer_name'}>
        <p className="text-xl font-bold text-gray-700">
          {user?.firstName?.[0]?.toUpperCase() || "U"}
        </p>
      </div>

      {/* USER DETAILS */}
      <div className={type === 'mobile' ? 'footer_email-mobile' : 'footer_email'}>
        <h1 className="text-14 truncate text-gray-700 font-semibold">
          {user?.firstName || "User"}
        </h1>
        <p className="text-14 truncate font-normal text-gray-600">
          {user?.email || "No Email"}
        </p>
      </div>

      {/* LOGOUT BUTTON */}
      <div className="footer_image cursor-pointer" onClick={handleLogOut}>
        <Image src="/icons/logout.svg" fill alt="logout" />
      </div>
    </footer>
  );
};

export default Footer;