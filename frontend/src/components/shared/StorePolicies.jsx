import React, { useContext } from 'react';
import { StoreContent, policies } from '../../utils/storeInfo';
import useLangStore from '../../store/useLangStore';

export default function StorePolicies() {
  const info = useContext(StoreContent)?.contactInfo;
  const language = useLangStore(s => s.language);
  return policies.map(([key, labels]) => {
    const text = info?.[key]?.[language]?.trim();
    return text && <details key={key} className="border-b py-3">
      <summary className="cursor-pointer font-bold">{labels[language]}</summary>
      <p className="mt-2 whitespace-pre-line">{text}</p>
    </details>;
  });
}
