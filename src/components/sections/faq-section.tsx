import { FAQS } from "@/data/firm";
import { Accordion, AccordionItem } from "@/components/ui/accordion";

export function FaqSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
            أسئلة شائعة
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
            إجابات واضحة قبل البدء
          </h2>
        </div>

        <Accordion className="mx-auto max-w-3xl">
          {FAQS.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </Accordion>
      </div>
    </section>
  );
}
