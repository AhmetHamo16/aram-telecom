import { useState } from 'react';
import toast from 'react-hot-toast';
import { translateFromArabic } from '../../services/productService';

const COPY = {
  ar: { button: 'ترجم من العربي ← EN و TR', busy: 'جارٍ الترجمة...', empty: 'اكتب الاسم أو الوصف بالعربي أولًا', done: 'تمت الترجمة، راجعها قبل الحفظ', failed: 'تعذّرت الترجمة، حاول مرة أخرى' },
  en: { button: 'Translate from Arabic → EN & TR', busy: 'Translating...', empty: 'Write the Arabic name or description first', done: 'Translated. Check it before saving', failed: 'Translation failed, try again' },
  tr: { button: 'Arapçadan çevir → EN ve TR', busy: 'Çevriliyor...', empty: 'Önce Arapça ad veya açıklama yazın', done: 'Çevrildi, kaydetmeden önce kontrol edin', failed: 'Çeviri başarısız, tekrar deneyin' },
};

// Fills the English and Turkish name/description from the Arabic ones.
// The description is always replaced; a name is only filled where it is still empty.
export default function TranslateFromArabic({ formData, setFormData, language, slugify }) {
  const [busy, setBusy] = useState(false);
  const copy = COPY[language] || COPY.ar;

  const run = async () => {
    const fields = {};
    if (formData.nameAr?.trim() && (!formData.nameEn?.trim() || !formData.nameTr?.trim())) fields.name = formData.nameAr;
    if (formData.descAr?.trim()) fields.desc = formData.descAr;
    if (!Object.keys(fields).length) return toast.error(copy.empty);

    setBusy(true);
    try {
      const out = await translateFromArabic(fields);
      setFormData((prev) => {
        const next = { ...prev };
        if (out.desc) { next.descEn = out.desc.en || prev.descEn; next.descTr = out.desc.tr || prev.descTr; }
        if (out.name) {
          if (!prev.nameEn?.trim() && out.name.en) { next.nameEn = out.name.en; if (slugify) next.slug = slugify(out.name.en); }
          if (!prev.nameTr?.trim() && out.name.tr) next.nameTr = out.name.tr;
        }
        return next;
      });
      toast.success(copy.done);
    } catch {
      toast.error(copy.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={run} disabled={busy} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-black text-black hover:bg-black hover:text-white transition-colors disabled:opacity-50">
      {busy ? copy.busy : copy.button}
    </button>
  );
}
