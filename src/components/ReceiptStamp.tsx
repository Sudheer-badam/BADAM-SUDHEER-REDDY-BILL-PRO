'use client';

import React, { useId } from 'react';

export function ReceiptStamp({
  shopName,
  paymentStatus = 'PAID',
  paymentMethod = 'CASH',
  className = '',
}: {
  shopName: string;
  paymentStatus?: string;
  paymentMethod?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const status = (paymentStatus || 'PAID').toUpperCase();
  const method = (paymentMethod || 'CASH').replace(/_/g, ' ').toUpperCase();

  const color =
    status === 'PENDING'
      ? '#e11d48' // vibrant rose-600
      : status === 'PARTIAL'
      ? '#d97706' // vibrant amber-600
      : '#059669'; // vibrant emerald-600

  const topLabel = shopName.trim().toUpperCase().slice(0, 26);

  return (
    <div
      className={`pointer-events-none select-none -rotate-12 inline-flex items-center justify-center ${className}`}
      aria-label={`${shopName} ${status} ${method} Stamp`}
    >
      <svg viewBox="0 0 120 120" className="w-[82px] h-[82px]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <path id={`topArc-${uid}`} d="M 17,58 A 43,43 0 1,1 103,58" />
          <path id={`botArc-${uid}`} d="M 16,65 A 44,44 0 0,0 104,65" />
        </defs>

        {/* Outer double circle */}
        <circle cx="60" cy="60" r="56" fill="none" stroke={color} strokeWidth="2.8" />
        <circle cx="60" cy="60" r="51" fill="none" stroke={color} strokeWidth="1.1" strokeDasharray="3 2" />

        {/* Curved Company / Shop Name */}
        <text fill={color} fontSize="7.4" fontWeight="900" letterSpacing="0.5">
          <textPath href={`#topArc-${uid}`} startOffset="50%" textAnchor="middle">
            {topLabel}
          </textPath>
        </text>

        {/* Curved Bottom Tag */}
        <text fill={color} fontSize="6.8" fontWeight="800" letterSpacing="0.5">
          <textPath href={`#botArc-${uid}`} startOffset="50%" textAnchor="middle">
            BILL PRO • VERIFIED
          </textPath>
        </text>

        {/* Center Stamp Band */}
        <rect
          x="10"
          y="46"
          width="100"
          height="28"
          rx="4"
          fill="none"
          stroke={color}
          strokeWidth="2"
        />
        <text
          x="60"
          y="59"
          textAnchor="middle"
          fill={color}
          fontSize="12.5"
          fontWeight="900"
          letterSpacing="1"
        >
          {status}
        </text>
        <text
          x="60"
          y="70"
          textAnchor="middle"
          fill={color}
          fontSize="7.4"
          fontWeight="800"
          letterSpacing="0.4"
        >
          BY {method}
        </text>
      </svg>
    </div>
  );
}
