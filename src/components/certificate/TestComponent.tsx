import { useState } from 'react';
import { FileText } from 'lucide-react';

export function TestComponent() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {[
          { label: 'Total', value: 5, icon: FileText, color: 'text-electric-400' },
        ].map((item, i) => (
          <div key={i} className="card p-5">
            <FileText size={20} className={item.color} />
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
