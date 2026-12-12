'use client';

import { use } from 'react';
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
  if (isLoading || !target) {
    return <div className="py-12 text-sm text-[#71717A]">Loading product matrix...</div>;
  }

  return <VariantMatrixBuilder initialProduct={target as never} />;
}
