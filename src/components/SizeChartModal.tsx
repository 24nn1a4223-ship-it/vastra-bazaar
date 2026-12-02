"use client";

import { Ruler, X } from "lucide-react";

interface SizeChartModalProps {
  open: boolean;
  onClose: () => void;
  category: string;
}

const SIZE_ROWS = [
  { size: "S", chest: "36", waist: "30", hip: "38", length: "42" },
  { size: "M", chest: "38", waist: "32", hip: "40", length: "43" },
  { size: "L", chest: "40", waist: "34", hip: "42", length: "44" },
  { size: "XL", chest: "42", waist: "36", hip: "44", length: "45" },
  { size: "XXL", chest: "44", waist: "38", hip: "46", length: "46" },
];

export default function SizeChartModal({
  open,
  onClose,
  category,
}: SizeChartModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2 text-brand-600">
            <Ruler className="h-5 w-5" />
            <h3 className="text-lg font-bold text-gray-900">
              Dress Size Chart ({category})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Close size chart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs text-gray-500">
          All garment measurements below are in <strong>inches</strong>. If you
          are between sizes, pick one size up for a relaxed fit.
        </p>

        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-center text-sm">
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                <th className="py-2.5 font-semibold">Size</th>
                <th className="py-2.5 font-semibold">Chest (in)</th>
                <th className="py-2.5 font-semibold">Waist (in)</th>
                <th className="py-2.5 font-semibold">Hip (in)</th>
                <th className="py-2.5 font-semibold">Length (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {SIZE_ROWS.map((row) => (
                <tr key={row.size} className="hover:bg-gray-50">
                  <td className="py-2.5 font-bold text-gray-900">{row.size}</td>
                  <td className="py-2.5 text-gray-600">{row.chest}&quot;</td>
                  <td className="py-2.5 text-gray-600">{row.waist}&quot;</td>
                  <td className="py-2.5 text-gray-600">{row.hip}&quot;</td>
                  <td className="py-2.5 text-gray-600">{row.length}&quot;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-xl bg-gray-50 p-3 text-xs text-gray-600 space-y-1">
          <p>
            <strong>Chest:</strong> Measure around the fullest part of your chest.
          </p>
          <p>
            <strong>Waist:</strong> Measure around the narrowest part of your waist.
          </p>
          <p>
            <strong>Sarees:</strong> Standard 5.5m Saree + 0.8m Unstitched Blouse (Free Size).
          </p>
        </div>
      </div>
    </div>
  );
}
