import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export const EyeIcon = (p: IconProps) => (
  <Icon {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Icon>
);
export const EyeOffIcon = (p: IconProps) => (
  <Icon {...p}><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" /></Icon>
);
export const InfoIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Icon>
);
export const CheckCircleIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.5 2.5L16 9.5" /></Icon>
);
export const WarningIcon = (p: IconProps) => (
  <Icon {...p}><path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 9.5v4M12 17h.01" /></Icon>
);
export const ErrorIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></Icon>
);
export const CloseIcon = (p: IconProps) => (
  <Icon {...p}><path d="M6 6l12 12M18 6 6 18" /></Icon>
);
export const MinusIcon = (p: IconProps) => <Icon {...p}><path d="M5 12h14" /></Icon>;
export const PlusIcon = (p: IconProps) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const MailIcon = (p: IconProps) => (
  <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></Icon>
);
export const LockIcon = (p: IconProps) => (
  <Icon {...p}><rect x="4" y="10.5" width="16" height="10" rx="3" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></Icon>
);
export const ArrowLeftIcon = (p: IconProps) => <Icon {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Icon>;
export const LogoutIcon = (p: IconProps) => (
  <Icon {...p}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" /></Icon>
);
export const BellIcon = (p: IconProps) => (
  <Icon {...p}><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2.2 2.2 0 0 0 4 0" /></Icon>
);
export const FloorPlanIcon = (p: IconProps) => (
  <Icon {...p}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 12h7M14 3v6M14 13v8M14 13h7" /></Icon>
);
export const ReceiptBellIcon = (p: IconProps) => (
  <Icon {...p}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" /></Icon>
);
export const ChartIcon = (p: IconProps) => (
  <Icon {...p}><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" /></Icon>
);
export const InboxIcon = (p: IconProps) => (
  <Icon {...p}><path d="M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z" /></Icon>
);

export const LayoutIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></Icon>
);
export const HomeIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></Icon>
);
export const DoorIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01" /><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z" /></Icon>
);
export const ExitIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="m16 17 5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /></Icon>
);
export const ArrowRightIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M5 12h14M12 5l7 7-7 7" /></Icon>;
export const HistoryIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></Icon>;
export const WalletIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></Icon>
);
export const CheckCircle2Icon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></Icon>
);
export const AlertTriangleIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01" /></Icon>
);
export const BedIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" /></Icon>;
export const MapPinIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></Icon>
);
export const WrenchIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></Icon>
);
export const SidebarIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></Icon>
);
export const MenuIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M4 6h16M4 12h16M4 18h16" /></Icon>;
export const StatsIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M3 3v16a2 2 0 0 0 2 2h16M7 16v-3M12 16V9M17 16v-6" /></Icon>;
export const TrashIcon = (p: IconProps) => (
  <Icon {...p}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" /></Icon>
);
export const ChevronDownIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="m6 9 6 6 6-6" /></Icon>;
export const ChevronRightIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="m9 18 6-6-6-6" /></Icon>;
export const SearchIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></Icon>;
export const CheckIcon = (p: IconProps) => <Icon strokeWidth="2.5" {...p}><path d="M20 6 9 17l-5-5" /></Icon>;
export const ImageIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></Icon>
);
export const UserIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Icon>;
export const UsersIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M16 3.13a4 4 0 0 1 0 7.75M22 21a7 7 0 0 0-5-6.7" /></Icon>
);
export const CalendarIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></Icon>
);
export const CardIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" /></Icon>;
export const QrIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="6" height="6" x="3" y="3" rx="1" /><rect width="6" height="6" x="15" y="3" rx="1" /><rect width="6" height="6" x="3" y="15" rx="1" /><path d="M15 15h2v2h-2zM19 19h2v2h-2zM15 19h2" /></Icon>
);
export const PhoneIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><rect width="12" height="20" x="6" y="2" rx="2" /><path d="M11 18h2" /></Icon>;
export const CashIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></Icon>
);
export const SparkIcon = (p: IconProps) => <Icon strokeWidth="2" {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></Icon>;
export const SettingsIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M20 7h-9M14 17H5" /><circle cx="17" cy="17" r="3" /><circle cx="7" cy="7" r="3" /></Icon>
);
export const PinIcon = (p: IconProps) => (
  <Icon {...p}><path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6zM12 15v5" /></Icon>
);
export const DownloadIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></Icon>
);
export const UploadIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 16V5m0 0-4 4m4-4 4 4M5 20h14" /></Icon>
);
export const FileIcon = (p: IconProps) => (
  <Icon {...p}><path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" /></Icon>
);
export const SendIcon = (p: IconProps) => (
  <Icon {...p}><path d="m4 12 16-8-6 17-3-7-7-2z" /></Icon>
);
export const ClockIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
);
export const ChevronLeftIcon = (p: IconProps) => (
  <Icon {...p}><path d="m15 6-6 6 6 6" /></Icon>
);
export const ShieldIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z" /></Icon>
);
export const PrinterIcon = (p: IconProps) => (
  <Icon {...p}><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" /></Icon>
);
export const BadgeCheckIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 3l2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 21l-2.2-1.6-2.7.1-.8-2.6L4.1 15.3 5 12.7l-.9-2.6 2.2-1.6.8-2.6 2.7.1z" /><path d="m9 12 2 2 4-4" /></Icon>
);
export const ShieldCheckIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z" /><path d="m9 12 2 2 4-4" /></Icon>
);
export const SnowflakeIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}>
    <path d="m10 20-1.25-2.5L6 18M10 4 8.75 6.5 6 6M14 20l1.25-2.5L18 18M14 4l1.25 2.5L18 6M17 21l-3-6h-4M17 3l-3 6 1.5 3M2 12h6.5L10 9M20 10l-1.5 2 1.5 2M22 12h-6.5L14 15M4 10l1.5 2L4 14M7 21l3-6-1.5-3M7 3l3 6h4" />
  </Icon>
);
export const StarIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M11.5 2.8a.6.6 0 0 1 1 0l2.6 5.3 5.9.9a.6.6 0 0 1 .3 1l-4.2 4.1 1 5.8a.6.6 0 0 1-.8.6L12 17.8l-5.3 2.7a.6.6 0 0 1-.8-.6l1-5.8-4.3-4.1a.6.6 0 0 1 .3-1l5.9-.9z" /></Icon>
);
export const BathIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-2.5 1V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" /><path d="M2 12h20M7 19v2M17 19v2" /></Icon>
);
export const ZapIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" /></Icon>
);
export const BikeIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><circle cx="18.5" cy="17.5" r="3.5" /><circle cx="5.5" cy="17.5" r="3.5" /><circle cx="15" cy="5" r="1" /><path d="M12 17.5V14l-3-3 4-3 2 3h2" /></Icon>
);
export const ShirtIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /></Icon>
);
export const UserCheckIcon = (p: IconProps) => (
  <Icon strokeWidth="2" {...p}><path d="m16 11 2 2 4-4" /><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></Icon>
);
