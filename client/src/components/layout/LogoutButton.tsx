'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

export function LogoutButton({
  className = '',
  label = 'Sign Out',
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`inline-flex items-center gap-2 text-sm text-[#52525B] hover:text-[#9F1239] transition-colors cursor-pointer ${className}`}
    >
      <LogOut className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
