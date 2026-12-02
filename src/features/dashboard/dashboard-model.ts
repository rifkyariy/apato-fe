import type { Property, PropertyDashboard } from '@/domain/property';
import { compareRoomNumbers } from '@/lib/format';
import { SAMPLE, sample } from '@/lib/sample';

import {
  sampleActions, sampleDueSoon, sampleGrowthAll, sampleGrowthByProperty, sampleMoneyByProperty, sampleRepairs,
} from './sample-data';

export type PropertyWithDashboard = { property: Property; dashboard: PropertyDashboard };

export function buildDashboard(items: PropertyWithDashboard[], activeId: string | null) {
  const indexed = items.map((item, index) => ({ ...item, index }));
  const scope = activeId ? indexed.filter((i) => i.property.id === activeId) : indexed;
  const inScope = (propertyIndex: number) => scope.some((s) => s.index === propertyIndex % items.length);

  const roomNumberAt = (propertyIndex: number, roomIndex: number) => {
    const rooms = items[propertyIndex % items.length].dashboard.room_types
      .flatMap((t) => t.rooms.map((r) => r.number))
      .sort(compareRoomNumbers);
    return rooms.length ? rooms[roomIndex % rooms.length] : String(101 + roomIndex);
  };
  const propertyName = (propertyIndex: number) => items[propertyIndex % items.length].property.name;

  const money = (index: number) => (SAMPLE ? sampleMoneyByProperty[index % sampleMoneyByProperty.length] : NO_MONEY);
  // Properties without rooms can't have bills, so they add no sample money.
  const sum = (pick: (m: ReturnType<typeof money>) => number) =>
    scope.reduce((t, s) => t + (s.dashboard.total_rooms > 0 ? pick(money(s.index)) : 0), 0);

  const totalRooms = scope.reduce((t, s) => t + s.dashboard.total_rooms, 0);
  const occupiedRooms = scope.reduce((t, s) => t + s.dashboard.occupied_rooms, 0);
  const billed = sum((m) => m.billed);
  const collected = sum((m) => m.collected);

  return {
    single: activeId ? scope[0] ?? null : null,
    occupancy: {
      total: totalRooms,
      occupied: occupiedRooms,
      vacant: totalRooms - occupiedRooms,
      percent: totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
    },
    money: {
      billed,
      collected,
      collectedPercent: billed ? Math.round((collected / billed) * 100) : 0,
      arrears: sum((m) => m.arrears),
      arrearsTenants: sum((m) => m.arrearsTenants),
      growth: !SAMPLE ? 0 : activeId && scope[0] ? sampleGrowthByProperty[scope[0].index % sampleGrowthByProperty.length] : sampleGrowthAll,
    },
    propertyCards: scope.map((s) => ({
      id: s.property.id,
      index: s.index,
      name: s.property.name,
      area: areaOf(s.property.address),
      rooms: s.dashboard.total_rooms,
      occupancyPercent: s.dashboard.total_rooms ? Math.round((s.dashboard.occupied_rooms / s.dashboard.total_rooms) * 100) : 0,
      money: money(s.index),
    })),
    actions: sample(sampleActions).filter((a) => inScope(a.property)).map((a) => ({
      ...a,
      where: `${propertyName(a.property)} · ${roomNumberAt(a.property, a.room)}`,
    })),
    repairs: sample(sampleRepairs).filter((r) => inScope(r.property)).map((r) => ({
      ...r,
      where: `${propertyName(r.property)} · ${r.room === null ? 'area umum' : roomNumberAt(r.property, r.room)}`,
    })),
    dueSoon: sample(sampleDueSoon).filter((d) => inScope(d.property)).map((d) => ({
      ...d,
      where: `${shortName(propertyName(d.property))} ${roomNumberAt(d.property, d.room)}`,
    })),
  };
}

const NO_MONEY = { billed: 0, collected: 0, arrears: 0, arrearsTenants: 0, paid: 0, late: 0, contact: 0 };

export type DashboardView = ReturnType<typeof buildDashboard>;

export function areaOf(address: string): string {
  const lines = address.split('\n').map((l) => l.trim()).filter(Boolean);
  const last = lines.at(-1) ?? '';
  return last.split(',')[0].replace(/\s*\d{5}\s*$/, '').trim() || last;
}

const shortName = (name: string) => name.replace(/^(\S)\S*\s+/, '$1. ');
