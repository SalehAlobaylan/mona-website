"use client";

import * as React from "react";
import { FIRM } from "@/data/firm";
import {
  formatGregorianNumeric,
  formatHijriNumeric,
  formatWeekdayAr,
} from "@/lib/date-utils";
import { numberToArabicWordsSar } from "@/lib/arabic-tafqeet";
import type { FeeContractPayload } from "@/lib/document-schemas";
import { A4LetterheadSheet } from "@/components/admin/a4-letterhead-sheet";
import { OfficialSignatureBlock } from "@/components/admin/official-signature-block";

const IBAN_STORAGE_KEY = "mona_firm_iban";
const BANK_STORAGE_KEY = "mona_firm_bank_name";

function formatNumberPlain(n: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function FeeContractPreview({
  docNumber,
  clientName,
  clientPhone,
  subject,
  issuedAt,
  payload,
}: {
  docNumber: string;
  clientName: string;
  clientPhone?: string;
  subject: string;
  issuedAt?: Date | string;
  payload: FeeContractPayload;
}) {
  const [storedIban, setStoredIban] = React.useState("");
  const [storedBank, setStoredBank] = React.useState("");

  React.useEffect(() => {
    try {
      setStoredIban(window.localStorage.getItem(IBAN_STORAGE_KEY) || "");
      setStoredBank(window.localStorage.getItem(BANK_STORAGE_KEY) || "");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const vatAmount = payload.includeVat
    ? (payload.baseAmount * (payload.vatRate || 15)) / 100
    : 0;
  const grandTotal = payload.baseAmount + vatAmount;
  const totalWords =
    payload.amountInWords?.trim() || numberToArabicWordsSar(grandTotal);

  const weekday = formatWeekdayAr(issuedAt);
  const hijriNum = formatHijriNumeric(issuedAt);
  const gregNum = formatGregorianNumeric(issuedAt);

  const resolvedBank =
    payload.bankName?.trim() || storedBank || FIRM.bankName || "مصرف الراجحي";
  const resolvedIban = payload.bankIban?.trim() || storedIban || FIRM.iban;
  const contractTitle = payload.contractTitle?.trim() || "عقد ترافع";
  const clientCapacity = payload.clientCapacity?.trim() || "أصالةً عن نفسه";
  const copiesCount = payload.copiesCount?.trim() || "نسختين";

  return (
    <A4LetterheadSheet
      docNumber={docNumber}
      docLabel={contractTitle}
      issuedAt={issuedAt}
    >
      {/* Basmalah & Formal Contract Title */}
      <div className="mb-5 text-center">
        <p className="text-xs font-bold text-navy/80 mb-1">
          بسم الله الرحمن الرحيم
        </p>
        <h1 className="text-[20px] font-extrabold text-navy">
          ({contractTitle})
        </h1>
      </div>

      {/* Opening Date & City Line */}
      <p className="mb-4 text-[13px] font-bold leading-7 text-ink">
        إنه في يوم ({weekday || "........"}) وتاريخ:{" "}
        <span dir="ltr" className="inline-block font-bold">
          {hijriNum}
        </span>{" "}
        الموافق:{" "}
        <span dir="ltr" className="inline-block font-bold">
          {gregNum}
        </span>
        ، في مدينة الرياض، تم تحرير هذا العقد بين كلٍّ من:
      </p>

      {/* Formal Two Parties */}
      <div className="mb-4 space-y-3 text-[13px] leading-7 text-ink">
        <div className="space-y-1">
          <p>
            <strong className="text-navy">1- </strong>
            <strong>{FIRM.nameAr}</strong>، ترخيص رقم (
            <span dir="ltr">{FIRM.licenseNumber}</span>)
            {payload.firmLegalEntityNo
              ? `، سجل منشأة قانونية رقم (${payload.firmLegalEntityNo})`
              : ""}
            ، عنوانه مدينة الرياض، البريد الإلكتروني (
            <span dir="ltr" className="underline">
              {FIRM.email}
            </span>
            )، جوال رقم (<span dir="ltr">{FIRM.phoneDisplay}</span>)، ويشار إليه
            في هذا العقد بـ <strong>(الطرف الأول)</strong>.
          </p>
          <p className="pr-5 font-bold text-navy">
            ويمثله في التوقيع: المحامية / منى عبد الرحمن العلي.
          </p>
        </div>

        <p>
          <strong className="text-navy">2- </strong>
          <strong>
            {payload.clientTitle || "السيد / السيدة"} /{" "}
            {clientName || "........................"}
          </strong>
          ، يحمل الهوية الوطنية / السجل رقم (
          <span dir="ltr">
            {payload.clientIdNumber || "...................."}
          </span>
          )، عنوانه {payload.clientAddress || "مدينة الرياض"}، جوال رقم (
          <span dir="ltr">{clientPhone || "...................."}</span>)، بصفته{" "}
          {clientCapacity} محل هذا العقد، ويشار إليه في هذا العقد بـ{" "}
          <strong>(الطرف الثاني)</strong>.
        </p>

        <p className="font-extrabold text-navy underline underline-offset-4">
          وبعد أن أقرّ الطرفان بأهليتهما المعتبرة شرعاً ونظاماً، اتفقا على ما
          يأتي:-
        </p>
      </div>

      {/* Preamble (تمهيد) */}
      <div className="mb-5 space-y-2.5 text-[13px] leading-7 text-ink">
        <h2 className="text-center text-[15px] font-extrabold text-[#8B1E24] underline underline-offset-4">
          تمهيد
        </h2>
        <p>
          {payload.caseSummary}
          {payload.courtName ? ` أمام (${payload.courtName})` : ""}
          {subject && !payload.caseSummary.includes(subject)
            ? ` بشأن (${subject})`
            : ""}
          ، وذلك بموجب الوكالة الشرعية رقم (
          <span dir="ltr" className="font-bold">
            {payload.najizAgencyNumber || "...................."}
          </span>
          ) الصادرة من خدمات الوكالات الإلكترونية (ناجز).
        </p>
        {payload.scopeItems && payload.scopeItems.length > 0 && (
          <ul className="pr-5 list-disc space-y-0.5 text-[12.5px] text-ink-secondary">
            {payload.scopeItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}
        <p className="font-bold text-navy underline underline-offset-4">
          أقرّ الطرف الثاني بكامل أهليته دون إجبار أنه المسؤول تجاه أتعاب الطرف
          الأول محل هذا العقد، فقد تم الاتفاق بالرضا والقبول بين الطرفين وهما
          بكامل أهليتهما المعتبرة شرعاً ونظاماً على ما يلي:-
        </p>
      </div>

      {/* Agreement Divider */}
      <h2 className="mb-4 text-center text-[15px] font-extrabold text-[#8B1E24] underline underline-offset-4">
        وتم الاتفاق بين الطرفين على ما يلي:-
      </h2>

      {/* Formal 13 Articles */}
      <div className="space-y-3.5 text-[13px] leading-7 text-ink">
        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الأول:-
          </h3>
          <p>
            يعتبر التمهيد المذكور أعلاه جزءاً لا يتجزأ من هذا العقد وبنداً من
            بنوده، ويُرجع إليه في تفسير وتنفيذ هذا العقد.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الثاني:-
          </h3>
          <p>
            يلتزم الطرف الثاني بإحضار وكالة شرعية لصالح الطرف الأول وذلك قبل
            مباشرة أي عمل يخص القضايا المحالة من قبله حتى يتمكن الطرف الأول من
            القيام بما تمليه عليه الوكالة في هذا العقد.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الثالث:-
          </h3>
          <p>
            الطرف الأول ليس ملزماً بالرجوع إلى الطرف الثاني فيما يقوم به من
            أعمال الوكالة في حدود الصلاحيات الممنوحة له، والتي ينص عليها صك
            الوكالة، وله أن يصرف تلك الأعمال حسب ما يرتئيه ضمن صلاحيته وبما يحفظ
            حقوق موكله، وأن يستشيره في الأعمال التي تتطلب الرجوع إليه حفاظاً على
            حقوقه.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الرابع:-
          </h3>
          <p>
            يلتزم الطرف الأول بأن يقوم بأعمال الوكالة المذكورة في المواد المشار
            إليها أعلاه بروح الإخلاص والتفاني وبذل الجهد والعناية اللازمة، سواءً
            بنفسه أو من ينوب عنه في ذلك من خلال المكتب.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الخامس:-
          </h3>
          <p>
            يلتزم الطرف الثاني بتحمل أي تكاليف قضائية أو رسوم أو غرامات تُفرض
            عليه بسبب القضية محل هذا العقد.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند السادس:-
          </h3>
          <p>
            يلتزم الطرف الأول ببذل الجهد والعناية اللازمة ومتابعة القضية محل
            العقد وحضور الجلسات أمام المحكمة المختصة أو من ينوب عنه، حتى
            انتهائها.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند السابع:-
          </h3>
          <p>
            يلتزم الطرف الثاني بأن يضع تحت تصرف الطرف الأول دوماً جميع الأوراق
            والوثائق والمستندات والصكوك والبيانات اللازمة في حال الطلب لمباشرة
            الدعوى.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الثامن:-
          </h3>
          <p>
            يلتزم الطرف الثاني بأن يحضر ما يتم طلبه من قِبل الطرف الأول، سواءً
            كانت مستندات أو شهود أو خلافه، كما يلتزم بعدم إجراء أي صلح أو تسوية
            أو تنازل عن الدعوى كلياً أو جزئياً عن الحق المدعى به، أو متابعة
            موضوعه بنفسه أو توكيل شخص آخر أو إلغاء الوكالة بدون علم الطرف الأول.
          </p>
        </div>

        {/* Article 9: Fees, Milestones, Non-Refundable, Cancellation & Bank Transfer */}
        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند التاسع:-
          </h3>
          <p className="mb-2">
            تم الاتفاق بين الطرفين على أن يدفع الطرف الثاني للطرف الأول أتعاب
            المحاماة والترافع بمبلغ وقدره (
            <strong dir="ltr">{formatNumberPlain(grandTotal)}</strong>){" "}
            <strong>{totalWords}</strong>
            {payload.includeVat
              ? ` (شامل ضريبة القيمة المضافة ${payload.vatRate}%)`
              : ""}
            . ويتحمل الطرف الثاني التكاليف القضائية والرسوم التي لا بد من دفعها
            لاستكمال الدعوى حتى انتهائها، كما يلي:-
          </p>
          <ol className="space-y-1.5 pr-5 list-decimal font-semibold">
            {payload.milestones.map((m, idx) => (
              <li key={idx} className="pr-1">
                التزم الطرف الثاني بأن يدفع للطرف الأول {m.label} بمبلغ وقدره (
                <strong dir="ltr">{formatNumberPlain(m.amount)}</strong>){" "}
                {numberToArabicWordsSar(m.amount)}، {m.dueCondition}.
              </li>
            ))}
            <li className="pr-1">
              لا يحق للطرف الثاني المطالبة باسترجاع المبالغ المدفوعة.
            </li>
            <li className="pr-1">
              {payload.terminationClause ||
                "يستحق الطرف الأول مبالغ الأتعاب كاملة في حال رغبة الطرف الثاني فسخ العقد أو الوكالة أو رغبته في عدم متابعة القضايا، كما يستحق الطرف الأول الأتعاب المتفق عليها في هذا العقد كاملة كما هي موضحة في هذا البند بالفقرة (1)."}
            </li>
            <li className="pr-1">
              يتم تحويل مبلغ الأتعاب على رقم الحساب الخاص بالمكتب بـ{" "}
              <strong>{resolvedBank}</strong> رقم (
              <span dir="ltr" className="font-mono font-bold text-navy">
                {resolvedIban || "........................"}
              </span>
              ).
            </li>
          </ol>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند العاشر:-
          </h3>
          <p>
            {payload.confidentialityClause ||
              "لا يحق للطرفين الإفصاح عن خطوات العمل أو مضمون هذا العقد بأي صورة كانت، ويكون في نطاق السرية بينهما حتى انتهاء الأعمال المتعلقة بموضوع هذا العقد."}
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الحادي عشر:-
          </h3>
          <p>
            {payload.jurisdictionClause ||
              "عند وجود خلاف أو نزاع لا سمح الله حول بنود هذا العقد سواءً ما يتعلق بتنفيذه، أو تفسيره أو صحته أو فسخه أو بطلانه وكل ما يتفرع عنه أو يرتبط به بأي وجه من الوجوه، فيتم إحالته وحسمه نهائياً أمام المحكمة المختصة في مدينة الرياض."}
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الثاني عشر:-
          </h3>
          <p>
            جميع الإخطارات والمراسلات التي تتم بين أطراف هذا العقد تُرسل بالبريد
            الإلكتروني المسجل والموضح للأطراف في هذا العقد، أو عبر رقم الجوال
            المعتمد، حتى ترتب جميع آثارها النظامية.
          </p>
        </div>

        <div className="avoid-break">
          <h3 className="font-extrabold text-[#8B1E24] underline underline-offset-4 mb-1">
            البند الثالث عشر:-
          </h3>
          <p className="font-bold underline underline-offset-4">
            على هذا تم تحرير هذا العقد من ({copiesCount}) وثلاثة عشر بنداً،
            واحتفظ كل طرف بنسخة للعمل بموجبها نظامياً، بعد التوقيع عليها من
            الطرفين.
          </p>
        </div>
      </div>

      {/* Formal Two-Party Signature Block */}
      <OfficialSignatureBlock
        showSignature={payload.showSignature}
        includeStamp={payload.includeStamp}
        includeSignatureImage={payload.includeSignatureImage}
        variant="dual"
        firstPartyLabel="الطرف الأول / المحامية"
        secondPartyLabel={`الطرف الثاني / ${payload.clientTitle || "السيد / السيدة"} ${
          clientName || ""
        }`.trim()}
      />
    </A4LetterheadSheet>
  );
}
