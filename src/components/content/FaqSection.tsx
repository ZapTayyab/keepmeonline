import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { HOME_FAQS } from '@/lib/seo';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h2 className="section-heading">Frequently asked questions</h2>
      <dl className="mt-6 divide-y divide-navy-900/10 rounded-2xl border border-navy-900/10 bg-white shadow-card">
        {HOME_FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={faq.question}>
              <dt>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-medium text-navy-900"
                  aria-expanded={isOpen}
                >
                  {faq.question}
                  <ChevronDown
                    className={`h-4 w-4 flex-shrink-0 text-navy-600 transition ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </dt>
              {isOpen && (
                <dd className="px-4 pb-4 text-sm text-navy-600 animate-slide-up">{faq.answer}</dd>
              )}
            </div>
          );
        })}
      </dl>
    </section>
  );
}
