import React from 'react';
import { notFound } from 'next/navigation';
import { HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { HouseDossierView } from '@/components/HouseDossierView';

export function generateStaticParams() {
  return HOUSE_ORDER.map((house) => ({ house }));
}

export default async function HouseDetailPage({
  params,
}: {
  params: Promise<{ house: string }>;
}) {
  const { house } = await params;
  if (!HOUSE_ORDER.includes(house as HouseId)) {
    notFound();
  }
  return <HouseDossierView houseId={house as HouseId} />;
}
