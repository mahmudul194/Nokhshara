'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { VariantMatrixBuilder } from '@/components/vendor/VariantMatrixBuilder';

export default function EditVendorProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['vendor-products-all'],
    queryFn: () => apiFetch<Array<Record<string, unknown>>>('/vendor/products'),
  });

  const target = products.find((p) => p.id === id);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-12 text-center text-[14px] text-[#62625E]">
        Loading product details...
      </div>
    );
  }

  if (!target) {
    return (
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-12 text-center space-y-3">
        <p className="text-[16px] font-semibold text-[#111111]">Product not found</p>
        <p className="text-[14px] text-[#62625E]">This item may have been removed or belongs to another store.</p>
        <Link
          href="/vendor/products"
          className="inline-flex h-10 items-center rounded-lg border border-[#D9D8D2] px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return <VariantMatrixBuilder initialProduct={target as never} />;
}
