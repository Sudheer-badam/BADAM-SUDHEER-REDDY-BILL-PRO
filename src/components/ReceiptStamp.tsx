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
      ? '#be123c' // rose-700
      : status === 'PARTIAL'
      ? '#b45309' // amber-700
      : '#047857'; // emerald-700

  const topLabel = shopName.trim().toUpperCase().slice(0, 26);

  return (
    <div
      className={`pointer-events-none select-none -rotate-12 inline-flex items-center justify-center ${className}`}
      aria-label={`${shopName} ${status} ${method} Stamp`}
    >
      <svg viewBox="0 0 120 120" className="w-[78px] h-[78px]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <path id={`topArc-${uid}`} d="M 18,60 A 42,42 0 1,1 102,60" />
          <path id={`botArc-${uid}`} d="M 16,64 A 44,44 0 0,0 104,64" />
        </defs>

        {/* Outer double circle */}
        <circle cx="60" cy="60" r="56" fill="rgba(255,255,255,0.82)" stroke={color} strokeWidth="2.5" />
        <circle cx="60" cy="60" r="51" fill="none" stroke={color} strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="60" cy="60" r="33" fill="none" stroke={color} strokeWidth="1" />

        {/* Curved Company / Shop Name */}
        <text fill={color} fontSize="7.2" fontWeight="800" letterSpacing="0.8">
          <textPath href={`#topArc-${uid}`} startOffset="50%" textAnchor="middle">
            {topLabel}
          </textPath>
        </text>

        {/* Curved Bottom Tag */}
        <text fill={color} fontSize="6.5" fontWeight="700" letterSpacing="0.7">
          <textPath href={`#botArc-${uid}`} startOffset="50%" textAnchor="middle">
            BILL PRO • VERIFIED
          </textPath>
        </text>

        {/* Center Stamp Band */}
        <rect
          x="10"
          y="45"
          width="100"
          height="30"
          rx="4"
          fill="#ffffff"
          stroke={color}
          strokeWidth="1.8"
        />
        <text
          x="60"
          y="58"
          textAnchor="middle"
          fill={color}
          fontSize="12"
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
          fontSize="7.2"
          fontWeight="800"
          letterSpacing="0.5"
        >
          BY {method}
        </text>
      </svg>
    </div>
  );
}
