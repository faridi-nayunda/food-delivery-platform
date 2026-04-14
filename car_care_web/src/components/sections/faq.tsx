"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Plus, Minus } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const faqs: FaqItem[] = [
  {
    question: "Je, Car Care TZ ni bure?",
    answer:
      "Ndiyo! Car Care TZ ni bure kabisa kwa watumiaji wote. Unaweza kupakua programu, kujiandikisha, na kutafuta huduma za magari bila malipo yoyote. Tunapata mapato kupitia makubaliano na karakana na wauza vipuri.",
  },
  {
    question: "Ninawezaje kusajili karakana yangu?",
    answer:
      "Kusajili karakana yako ni rahisi sana. Pakua programu ya Car Care TZ, chagua 'Sajili Karakana', jaza taarifa za karakana yako pamoja na picha, na utume maombi yako. Timu yetu itakagua na kuidhinisha ndani ya masaa 24.",
  },
  {
    question: "Je, programu inapatikana Tanzania nzima?",
    answer:
      "Ndiyo, Car Care TZ inapatikana katika mikoa yote ya Tanzania. Hata hivyo, idadi ya karakana na mafundi inaweza kutofautiana kulingana na eneo. Tunaendelea kuongeza huduma katika maeneo yote ya nchi.",
  },
  {
    question: "Ninawezaje kupata fundi wa kuaminika?",
    answer:
      "Car Care TZ ina mfumo wa ukadiriaji ambapo watumiaji wanaweza kutoa nyota na maoni kuhusu mafundi na karakana. Tafuta huduma unayohitaji, linganisha ukadiriaji na maoni ya watumiaji wengine, na uchague fundi anayefaa zaidi.",
  },
  {
    question: "Je, taarifa zangu ziko salama?",
    answer:
      "Usalama wa taarifa zako ni kipaumbele chetu. Tunatumia teknolojia ya kisasa ya usimbaji fiche kulinda data yako yote. Hatushiriki taarifa zako na mtu yeyote bila ridhaa yako.",
  },
];

function AccordionItem({
  faq,
  isOpen,
  onClick,
  index,
}: {
  faq: FaqItem;
  isOpen: boolean;
  onClick: () => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 24,
        delay: index * 0.08,
      }}
      className={`border-b border-brown-900/5 last:border-b-0 transition-colors ${
        isOpen ? "bg-gold-500/[0.03]" : ""
      }`}
    >
      <button
        onClick={onClick}
        className="flex w-full items-center justify-between py-6 text-left transition-colors duration-200 hover:text-gold-500"
        aria-expanded={isOpen}
      >
        <span className="pr-6 font-heading text-base font-semibold text-brown-900 sm:text-lg">
          {faq.question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
            isOpen
              ? "bg-gold-500 text-white"
              : "bg-offWhite text-brown-500"
          }`}
        >
          {isOpen ? (
            <Minus className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-6 pr-14 text-sm leading-relaxed text-brown-600 sm:text-base">
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="maswali" className="section-padding bg-offWhite">
      <div className="container-max">
        {/* Section heading */}
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-500">
            Maswali Yanayoulizwa Mara kwa Mara
          </span>
          <h2 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl lg:text-5xl">
            Maswali na Majibu
          </h2>
          <p className="mx-auto max-w-xl text-base text-brown-600">
            Pata majibu ya maswali unayouliza mara kwa mara kuhusu Car Care TZ.
          </p>
        </motion.div>

        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-brown-900/5 bg-white px-6 shadow-card-default sm:px-8">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              faq={faq}
              isOpen={openIndex === index}
              onClick={() => handleToggle(index)}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
