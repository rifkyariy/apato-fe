export type BankCode = 'bca' | 'mandiri' | 'bni' | 'bri' | 'cimb';

export const BANKS: { code: BankCode; name: string }[] = [
  { code: 'bca', name: 'BCA' },
  { code: 'mandiri', name: 'Mandiri' },
  { code: 'bni', name: 'BNI' },
  { code: 'bri', name: 'BRI' },
  { code: 'cimb', name: 'CIMB Niaga' },
];

export const bankName = (code: BankCode) => BANKS.find((b) => b.code === code)?.name ?? code;

/** Logos shown per tenant payment method (design L4 step 3 preview). */
export const METHOD_BRANDS = {
  va: [{ logo: 'bca', name: 'BCA' }, { logo: 'mandiri', name: 'Mandiri' }, { logo: 'bni', name: 'BNI' }],
  qr: [{ logo: 'qris', name: 'QRIS' }],
  ew: [{ logo: 'dana', name: 'DANA' }, { logo: 'ovo', name: 'OVO' }, { logo: 'gopay', name: 'GoPay' }],
  tn: [],
} as const;
