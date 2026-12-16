import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { ScrollReveal } from '../../motion/ScrollReveal';
import { submitInquiry, validateInquiryClientSide } from '../../services/apiClient';
import {
  INQUIRY_BUDGET_RANGES,
  INQUIRY_EVENT_TYPES,
  type InquiryPayload,
  type InquiryReceipt,
  type InquiryValidationErrors,
} from '../../types/inquiry';
import { MagneticButton } from '../../ui/MagneticButton';

interface InquirySectionProps {
  preselectedEventType?: string;
  preselectedContextNote?: string;
}

const INITIAL_FORM: InquiryPayload = {
  name: '',
  email: '',
  company: '',
  eventType: INQUIRY_EVENT_TYPES[0],
  targetDate: '',
  budgetRange: INQUIRY_BUDGET_RANGES[1],
  message: '',
};

export function InquirySection({
  preselectedEventType,
  preselectedContextNote,
}: InquirySectionProps) {
  const [form, setForm] = useState<InquiryPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitBannerError, setSubmitBannerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    message: string;
    data: InquiryReceipt;
  } | null>(null);

  useEffect(() => {
    if (!preselectedEventType && !preselectedContextNote) {
      return;
    }

    setReceipt(null);
    setForm((prev) => ({
      ...prev,
      eventType: preselectedEventType || prev.eventType,
      message:
        preselectedContextNote && !prev.message.trim()
          ? preselectedContextNote
          : prev.message,
    }));
  }, [preselectedEventType, preselectedContextNote]);

  const handleFieldChange = (field: keyof InquiryPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitBannerError) {
      setSubmitBannerError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitBannerError(null);

    const validationErrors = validateInquiryClientSide(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitBannerError('Mohon periksa kembali kolom yang ditandai sebelum mengirim brief.');
      return;
    }

    setIsSubmitting(true);
    const response = await submitInquiry(form);
    setIsSubmitting(false);

    if (response.status === 'success' && response.data) {
      setReceipt({
        message: response.message,
        data: response.data,
      });
      setErrors({});
      setForm(INITIAL_FORM);
      return;
    }

    if (response.errors) {
      setErrors(response.errors);
    }
    setSubmitBannerError(response.message || 'Gagal mengirim brief. Silakan coba kembali.');
  };

  return (
    <section id="kontak" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
        <div className="relative mb-16 h-px w-full bg-white/[0.1]" aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#F4F5F4]" />
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Studio Pitch */}
          <ScrollReveal className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-[#B5F71E]">[Mulai Diskusi]</p>
              <h2 className="mt-4 font-display text-3xl leading-[1.24] text-[#F4F5F4] sm:text-4xl">
                Rancang <span className="text-[#B5F71E]">Event</span> Berikutnya
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#9A9E9B]">
                Kirimkan brief singkat mengenai kategori acara, target tanggal, dan estimasi skala
                produksi. Tim Event Organizer Sinnay Event Creation akan merespons dalam 1×24 jam
                kerja.
              </p>
            </div>

            <div className="mt-10 space-y-5 border-t border-white/[0.08] pt-7 text-xs">
              <div>
                <p className="font-mono text-[#585D5A]">[Email Produksi]</p>
                <a
                  href="mailto:hello@sinnayevent.id"
                  className="mt-1.5 inline-block text-sm font-medium text-[#F4F5F4] transition-colors hover:text-[#B5F71E]"
                >
                  hello@sinnayevent.id
                </a>
              </div>
              <div>
                <p className="font-mono text-[#585D5A]">[Studio & Workshop]</p>
                <p className="mt-1.5 text-sm text-[#9A9E9B]">
                  Kemang Timur No. 48, Jakarta Selatan · Canggu, Bali
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Sharp Architectural Inquiry Form */}
          <ScrollReveal delay={0.08} className="lg:col-span-7">
            <div className="border border-white/[0.1] bg-[#111312] p-6 sm:p-9">
              {receipt ? (
                <div className="py-6" role="status" aria-live="polite">
                  <div className="flex items-center gap-3 text-[#B5F71E]">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="font-display text-lg text-[#F4F5F4]">
                      Brief Proyek Diterima
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#9A9E9B]">{receipt.message}</p>

                  <dl className="mt-7 grid gap-4 border-y border-white/[0.08] py-5 sm:grid-cols-3">
                    <div>
                      <dt className="font-mono text-[11px] text-[#7A7F7C]">Referensi</dt>
                      <dd className="mt-1 font-mono text-sm tabular-nums text-[#B5F71E]">
                        {receipt.data.referenceId}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] text-[#7A7F7C]">Perusahaan</dt>
                      <dd className="mt-1 text-sm text-[#F4F5F4]">{receipt.data.company}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] text-[#7A7F7C]">Jenis Event</dt>
                      <dd className="mt-1 text-sm text-[#F4F5F4]">{receipt.data.eventType}</dd>
                    </div>
                  </dl>

                  <div className="mt-7">
                    <MagneticButton variant="secondary" onClick={() => setReceipt(null)}>
                      [Kirim Brief Baru]
                    </MagneticButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {submitBannerError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-3 border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{submitBannerError}</span>
                    </div>
                  ) : null}

                  {/* Interactive Event-Type Selector */}
                  <fieldset>
                    <legend className="font-mono text-[11px] text-[#9A9E9B]">
                      [Pilih Jenis Event] <span className="text-[#B5F71E]">*</span>
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {INQUIRY_EVENT_TYPES.map((option) => {
                        const isSelected = form.eventType === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleFieldChange('eventType', option)}
                            aria-pressed={isSelected}
                            className={`min-h-[38px] border px-3.5 py-2 text-xs whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5F71E] ${
                              isSelected
                                ? 'border-[#B5F71E] bg-[#B5F71E] font-semibold text-[#080909]'
                                : 'border-white/12 bg-[#080909] text-[#9A9E9B] hover:border-white/30 hover:text-[#F4F5F4]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {errors.eventType ? (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.eventType}</span>
                      </p>
                    ) : null}
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inquiry-name" className="block font-mono text-[11px] text-[#9A9E9B]">
                        Nama Lengkap <span className="text-[#B5F71E]">*</span>
                      </label>
                      <input
                        id="inquiry-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Raka Pratama"
                        aria-invalid={Boolean(errors.name)}
                        className="mt-2 w-full border border-white/12 bg-[#080909] px-4 py-3 text-sm text-[#F4F5F4] placeholder-[#585D5A] transition-colors focus:border-[#B5F71E] focus:outline-none"
                      />
                      {errors.name ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="inquiry-email" className="block font-mono text-[11px] text-[#9A9E9B]">
                        Email Kerja <span className="text-[#B5F71E]">*</span>
                      </label>
                      <input
                        id="inquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        placeholder="raka@perusahaan.co.id"
                        aria-invalid={Boolean(errors.email)}
                        className="mt-2 w-full border border-white/12 bg-[#080909] px-4 py-3 text-sm text-[#F4F5F4] placeholder-[#585D5A] transition-colors focus:border-[#B5F71E] focus:outline-none"
                      />
                      {errors.email ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="inquiry-company"
                        className="block font-mono text-[11px] text-[#9A9E9B]"
                      >
                        Brand / Perusahaan <span className="text-[#B5F71E]">*</span>
                      </label>
                      <input
                        id="inquiry-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        value={form.company}
                        onChange={(e) => handleFieldChange('company', e.target.value)}
                        placeholder="PT Kreasi Nusantara"
                        aria-invalid={Boolean(errors.company)}
                        className="mt-2 w-full border border-white/12 bg-[#080909] px-4 py-3 text-sm text-[#F4F5F4] placeholder-[#585D5A] transition-colors focus:border-[#B5F71E] focus:outline-none"
                      />
                      {errors.company ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.company}</span>
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-date"
                        className="block font-mono text-[11px] text-[#9A9E9B]"
                      >
                        Estimasi Tanggal
                      </label>
                      <input
                        id="inquiry-date"
                        name="targetDate"
                        type="date"
                        value={form.targetDate}
                        onChange={(e) => handleFieldChange('targetDate', e.target.value)}
                        aria-invalid={Boolean(errors.targetDate)}
                        className="mt-2 w-full border border-white/12 bg-[#080909] px-3.5 py-3 font-mono text-sm tabular-nums text-[#F4F5F4] transition-colors focus:border-[#B5F71E] focus:outline-none"
                      />
                      {errors.targetDate ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.targetDate}</span>
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-budget"
                        className="block font-mono text-[11px] text-[#9A9E9B]"
                      >
                        Estimasi Anggaran <span className="text-[#B5F71E]">*</span>
                      </label>
                      <select
                        id="inquiry-budget"
                        name="budgetRange"
                        value={form.budgetRange}
                        onChange={(e) => handleFieldChange('budgetRange', e.target.value)}
                        aria-invalid={Boolean(errors.budgetRange)}
                        className="mt-2 w-full border border-white/12 bg-[#080909] px-3.5 py-3 text-sm text-[#F4F5F4] transition-colors focus:border-[#B5F71E] focus:outline-none"
                      >
                        {INQUIRY_BUDGET_RANGES.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                      {errors.budgetRange ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.budgetRange}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block font-mono text-[11px] text-[#9A9E9B]"
                    >
                      Ringkasan Kebutuhan Event <span className="text-[#B5F71E]">*</span>
                    </label>
                    <textarea
                      id="inquiry-message"
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Ceritakan konsep acara, estimasi kapasitas tamu, lokasi, dan kebutuhan teknis utama..."
                      aria-invalid={Boolean(errors.message)}
                      className="mt-2 w-full resize-y border border-white/12 bg-[#080909] px-4 py-3 text-sm leading-relaxed text-[#F4F5F4] placeholder-[#585D5A] transition-colors focus:border-[#B5F71E] focus:outline-none"
                    />
                    {errors.message ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    ) : null}
                  </div>

                  <MagneticButton
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    className="w-full py-3.5 font-mono text-xs font-semibold uppercase"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Mengirim Brief...</span>
                      </>
                    ) : (
                      <>
                        <span>Kirim Brief Proyek</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </MagneticButton>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
