'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { FormError } from '@/components/form-error';
import { Button, ButtonLink, Card, ChoiceTiles, PlusIcon, SelectField, MoneyInput, SampleAction, SampleBadge, TextareaField, TextField, TrashIcon, useConfirm, useToast } from '@/components/ui';
import type { FormState } from '@/domain/form';
import type { Property, PropertyDashboard } from '@/domain/property';
import { deleteRoomTypeAction, updatePropertyAction, updateRoomTypeAction } from '@/features/rooms/actions';
import { formatRupiah } from '@/lib/format';
import { routes } from '@/lib/routes';

export function PropertySettings({ property, dashboard }: { property: Property; dashboard: PropertyDashboard }) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();

  return (
    <>
      <Card as="section">
        <form id="property-form" className="stack" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); start(async () => {
          const input = { name: String(form.get('name')).trim(), address: String(form.get('address')).trim() };
          const r = await updatePropertyAction(property.id, input);
          setState(r);
          if (r?.ok) {
            toast({ tone: 'success', title: 'Properti tersimpan', message: `Perubahan ${input.name} sudah disimpan.` });
            router.refresh();
          }
        }); }}>
          <div className="row row--between"><h2 className="h2">{property.name}</h2><span className="cap">Pengaturan per properti</span></div>
          <FormError state={state} />
          <div className="grid2">
            <TextField label="Nama properti" name="name" required maxLength={100} defaultValue={property.name} error={state?.fields?.name} />
            {/* ponytail: property type isn't stored by the API yet (BACKEND-GAPS.md). */}
            <SelectField label="Jenis" defaultValue="campur">
              <option value="putra">Putra</option><option value="putri">Putri</option><option value="campur">Campur</option>
            </SelectField>
          </div>
          <TextareaField label="Alamat" name="address" required rows={2} maxLength={500} defaultValue={property.address} error={state?.fields?.address} />
          {pending && <span className="cap">Menyimpan…</span>}
        </form>
      </Card>

      <Card as="section">
        <div className="row row--between">
          <h2 className="h2">Tipe kamar</h2>
          <ButtonLink href={`${routes.newRooms}?property=${property.id}`} variant="soft" size="sm"><PlusIcon />Tambah tipe</ButtonLink>
        </div>
        {dashboard.room_types.map((t) => <RoomTypeRow key={t.id} propertyId={property.id} type={t} />)}
        {dashboard.room_types.length === 0 && <p className="cap">Belum ada tipe kamar.</p>}
        <span className="cap">Perubahan harga berlaku untuk penyewa baru. Penyewa yang sedang tinggal memakai harga saat check-in.</span>
      </Card>

      <Card as="section" className="stack">
        <div className="row row--between"><h2 className="h2">Fasilitas umum</h2><SampleBadge /></div>
        <ChoiceTiles legend="Fasilitas" name="facilities" multiple columns={5} defaultValue={['wifi', 'kitchen', 'parking']}
          options={[{ value: 'wifi', label: 'WiFi' }, { value: 'kitchen', label: 'Dapur' }, { value: 'parking', label: 'Parkir motor' },
            { value: 'laundry', label: 'Laundry' }, { value: 'cctv', label: 'CCTV' }]} />
        <TextareaField label="Peraturan kos" rows={3} defaultValue="Jam malam 22.00. Tamu wajib lapor penjaga." />
      </Card>

      <DangerZone property={property} dashboard={dashboard} />
    </>
  );
}

function RoomTypeRow({ propertyId, type }: { propertyId: string; type: PropertyDashboard['room_types'][number] }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(type.price);
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const confirm = useConfirm();

  const remove = async () => {
    if (!(await confirm({ tone: 'danger', title: `Hapus tipe ${type.name}?`, message: 'Tipe ini belum punya kamar, jadi bisa dihapus.', confirmLabel: 'Hapus tipe' }))) return;
    start(async () => {
      const r = await deleteRoomTypeAction(propertyId, type.id);
      if (r?.ok) { toast({ tone: 'success', title: 'Tipe kamar dihapus', message: `${type.name} sudah dihapus.` }); router.refresh(); }
      else toast({ tone: 'danger', title: 'Tipe kamar belum bisa dihapus', message: r?.message ?? 'Coba lagi.' });
    });
  };

  if (!editing) {
    return (
      <div className="srow">
        <div><b>{type.name}</b><div className="cap">{type.rooms_count} kamar · {formatRupiah(type.price)} / bln</div></div>
        <div className="row">
          <Button variant="soft" size="sm" onClick={() => setEditing(true)}>Ubah</Button>
          <Button variant="ghost" size="sm" onClick={remove} loading={pending} disabled={type.rooms_count > 0}
            aria-label={`Hapus tipe ${type.name}`} title={type.rooms_count > 0 ? 'Pindahkan atau hapus kamarnya dulu' : 'Hapus tipe'}><TrashIcon /></Button>
        </div>
      </div>
    );
  }
  return (
    <form className="srow srow--edit" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); start(async () => {
      const r = await updateRoomTypeAction(propertyId, type.id, { name: String(form.get('name')).trim(), price });
      setState(r);
      if (r?.ok) {
        toast({ tone: 'success', title: 'Tipe kamar tersimpan', message: 'Nama dan harga tipe kamar sudah diperbarui.' });
        setEditing(false);
        router.refresh();
      }
    }); }}>
      <FormError state={state} />
      <div className="grid2">
        <TextField label="Nama tipe" name="name" required maxLength={50} defaultValue={type.name} error={state?.fields?.name} />
        <MoneyInput label="Harga per bulan" value={price} onChange={setPrice} invalid={!!state?.fields?.price} />
      </div>
      {state?.fields?.price && <span className="ap-field__error">{state.fields.price}</span>}
      <div className="row">
        <Button type="submit" size="sm" loading={pending}>Simpan</Button>
        <Button variant="soft" size="sm" onClick={() => setEditing(false)} disabled={pending}>Batal</Button>
      </div>
    </form>
  );
}

/** "Hapus properti" with a confirm toast. ponytail: UI only, the API has no property delete yet (BACKEND-GAPS.md). */
function DangerZone({ property, dashboard }: { property: Property; dashboard: PropertyDashboard }) {
  const toast = useToast();
  const confirm = useConfirm();
  const occupied = dashboard.occupied_rooms;
  const remove = async () => {
    if (occupied > 0) {
      toast({ tone: 'warning', title: `${property.name} masih dihuni`,
        message: `${occupied} kamar masih ada penyewanya. Check-out semua penyewa dulu sebelum menghapus properti.` });
      return;
    }
    const ok = await confirm({
      title: `Hapus ${property.name}?`, confirmLabel: 'Hapus properti',
      message: `${dashboard.total_rooms} kamar, tipe kamar, dan riwayatnya ikut terhapus. Tindakan ini tidak bisa dibatalkan.`,
    });
    if (!ok) return;
    toast({ tone: 'info', title: 'Segera hadir', message: 'Menghapus properti belum tersedia. Datamu tidak diubah.' });
  };
  return (
    <Card as="section" className="row row--between danger-zone">
      <div>
        <b>Zona bahaya</b>
        <div className="cap">Arsipkan: data disimpan, tidak dihitung kuota. Hapus: {property.name} dan {dashboard.total_rooms} kamarnya hilang permanen. Properti yang masih dihuni tidak bisa dihapus.</div>
      </div>
      <div className="row">
        <SampleAction variant="soft" size="sm">Arsipkan</SampleAction>
        <Button variant="danger" size="sm" onClick={remove}><TrashIcon />Hapus properti</Button>
      </div>
    </Card>
  );
}
