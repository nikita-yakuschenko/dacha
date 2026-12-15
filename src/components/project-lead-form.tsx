"use client";
import { useId, useRef, useState, type FormEvent } from "react";
import { IconArrowRight, IconCheck, IconLoader2 } from "@tabler/icons-react";
import { type Project } from "@/lib/data";
import { getAttribution, track } from "@/lib/analytics";
import { metrikaGoal } from "@/lib/metrika";
import { useSelection } from "./selection";
import { PrivacyLink } from "./privacy-dialog";

// Маска телефона: +7 (999) 123-45-67 из любых введённых цифр
function maskPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits[0] === "8") digits = `7${digits.slice(1)}`;
  if (digits[0] !== "7") digits = `7${digits}`;
  const rest = digits.slice(1, 11);
  let masked = "+7";
  if (rest.length > 0) masked += ` (${rest.slice(0, 3)}`;
  if (rest.length > 3) masked += `) ${rest.slice(3, 6)}`;
  if (rest.length > 6) masked += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) masked += `-${rest.slice(8, 10)}`;
  return masked;
}

export function ProjectLeadForm({ project, projectSlug, source, submitLabel = "Получить расчёт", done, interest }: { project?: Project; projectSlug?: string; source: string; submitLabel?: string; done?: string; interest?: string }) {
  const { selection } = useSelection();
  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  // Ошибки по полям показываем в строке подписи, чтобы форма не меняла высоту
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [sendFailed, setSendFailed] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const requestId = useRef<string | null>(null);
  const format = selection.format === "assembly" ? "assembly" : "kit";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const found = {
      name: name.trim() ? undefined : "Укажите имя",
      phone: phone.replace(/\D/g, "").length === 11 ? undefined : "Нужно 10 цифр после +7",
      consent: consent ? undefined : "Нужно согласие",
    };
    setErrors(found);
    setSendFailed(false);
    if (found.name || found.phone || found.consent) { (found.name ? nameRef : found.phone ? phoneRef : consentRef).current?.focus(); return; }
    setStatus("sending");
    requestId.current ||= crypto.randomUUID();
    try {
      const slug = project?.slug ?? projectSlug ?? selection.project;
      const response = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestId.current }, body: JSON.stringify({ name: name.trim(), channel: "phone", contact: phone, project: slug, format: projectSlug ? "kit" : format, terrace: projectSlug ? false : selection.terrace, extras: projectSlug ? [] : selection.extras, ...(interest ? { interest } : {}), attribution: getAttribution() }), signal: AbortSignal.timeout(15000) });
      const receipt: { accepted?: boolean; id?: string } = await response.json();
      if (!response.ok || receipt.accepted !== true || !receipt.id) throw new Error("No receipt");
      track({ event: "lead_accepted", project: slug, format: projectSlug ? "kit" : format });
      metrikaGoal("lead_accepted", { source, project: slug, kind: slug === "custom" && source === "custom" ? "custom" : "calculation" });
      setStatus("done");
    } catch {
      setSendFailed(true);
      setStatus("idle");
    }
  }

  if (status === "done") return <div className="lead-done" role="status">
    <span className="lead-done-icon"><IconCheck size={26} stroke={2.2} /></span>
    <h3>Спасибо{name.trim() && `, ${name.trim()}`}!</h3>
    <p>{done ? <>{"Перезвоним на\u00a0"}{phone}{". "}{done}</> : project ? `Перезвоним на ${phone} и рассчитаем дом «${project.name}» под ваш участок.` : `Перезвоним на ${phone}, поможем выбрать дом и посчитаем стоимость.`}</p>
  </div>;

  return <form className="lead-form" onSubmit={submit} noValidate>
    <div className="lead-field" data-filled={name.length > 0} data-invalid={!!errors.name}>
      <input ref={nameRef} id={`${id}-name`} value={name} onChange={e => { setName(e.target.value.slice(0, 80)); setErrors(prev => ({ ...prev, name: undefined })); }} autoComplete="given-name" aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-error` : undefined} />
      <label htmlFor={`${id}-name`}>Имя</label>
      {errors.name && <span className="lead-error" id={`${id}-name-error`} role="alert">{errors.name}</span>}
    </div>
    <div className="lead-field" data-filled={phone.length > 0} data-invalid={!!errors.phone}>
      <input ref={phoneRef} id={`${id}-phone`} value={phone} onChange={e => { setPhone(maskPhone(e.target.value)); setErrors(prev => ({ ...prev, phone: undefined })); }} type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-error` : undefined} />
      <label htmlFor={`${id}-phone`}>Телефон</label>
      {errors.phone && <span className="lead-error" id={`${id}-phone-error`} role="alert">{errors.phone}</span>}
    </div>
    <button className="lead-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? <><IconLoader2 className="loading-icon" size={20} />Отправляем…</> : sendFailed ? <span role="alert">Не отправилось, ещё раз</span> : <>{submitLabel}<IconArrowRight size={20} /></>}</button>
    <label className="lead-consent" data-invalid={!!errors.consent}>
      <input ref={consentRef} type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setErrors(prev => ({ ...prev, consent: undefined })); }} aria-invalid={!!errors.consent} />
      <span>Соглашаюсь на <PrivacyLink>обработку персональных данных</PrivacyLink></span>
    </label>
  </form>;
}

// Финальный блок: только телефон. Имя в сделке — сам номер, чтобы менеджер видел, кто звонил
export function BuyPhoneForm() {
  const id = useId();
  const phoneRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; consent?: string }>({});
  const [sendFailed, setSendFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const requestId = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const found = {
      phone: phone.replace(/\D/g, "").length === 11 ? undefined : "Нужно 10 цифр после +7",
      consent: consent ? undefined : "Нужно согласие",
    };
    setErrors(found);
    setSendFailed(false);
    if (found.phone || found.consent) { (found.phone ? phoneRef : consentRef).current?.focus(); return; }
    setStatus("sending");
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestId.current }, body: JSON.stringify({ name: phone, channel: "phone", contact: phone, project: "custom", format: "kit", terrace: false, extras: [], attribution: getAttribution() }), signal: AbortSignal.timeout(15000) });
      const receipt: { accepted?: boolean; id?: string } = await response.json();
      if (!response.ok || receipt.accepted !== true || !receipt.id) throw new Error("No receipt");
      track({ event: "lead_accepted", project: "custom", format: "kit" });
      metrikaGoal("lead_accepted", { source: "buy", kind: "callback" });
      setStatus("done");
    } catch {
      setSendFailed(true);
      setStatus("idle");
    }
  }

  if (status === "done") return <div className="lead-done" role="status"><span className="lead-done-icon"><IconCheck size={26} stroke={2.2} /></span><h3>Спасибо!</h3><p>{"Перезвоним на\u00a0"}{phone}{" и\u00a0поможем купить дом."}</p></div>;

  return <form className="final-buy" onSubmit={submit} noValidate>
    <div className="lead-field" data-filled={phone.length > 0} data-invalid={!!errors.phone}>
      <input ref={phoneRef} id={`${id}-phone`} value={phone} onChange={e => { setPhone(maskPhone(e.target.value)); setErrors(prev => ({ ...prev, phone: undefined })); }} type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-error` : undefined} />
      <label htmlFor={`${id}-phone`}>Телефон</label>
      {errors.phone && <span className="lead-error" id={`${id}-phone-error`} role="alert">{errors.phone}</span>}
    </div>
    <button className="lead-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? <><IconLoader2 className="loading-icon" size={20} />Отправляем…</> : sendFailed ? <span role="alert">Не отправилось, ещё раз</span> : <>{"Купить дом"}<IconArrowRight size={20} /></>}</button>
    <label className="lead-consent" data-invalid={!!errors.consent}>
      <input ref={consentRef} type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setErrors(prev => ({ ...prev, consent: undefined })); }} aria-invalid={!!errors.consent} />
      <span>Соглашаюсь на <PrivacyLink>обработку персональных данных</PrivacyLink></span>
    </label>
  </form>;
}

// Вопрос со страницы: телефон и текст. Имя в сделке — номер, вопрос — в комментарии
export function FaqQuestionForm() {
  const id = useId();
  const phoneRef = useRef<HTMLInputElement>(null);
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const [phone, setPhone] = useState("");
  const [question, setQuestion] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; question?: string; consent?: string }>({});
  const [sendFailed, setSendFailed] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const requestId = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const text = question.trim().replace(/\s+/g, " ");
    const found = {
      phone: phone.replace(/\D/g, "").length === 11 ? undefined : "Нужно 10 цифр после +7",
      question: text ? undefined : "Напишите вопрос",
      consent: consent ? undefined : "Нужно согласие",
    };
    setErrors(found);
    setSendFailed(false);
    if (found.phone || found.question || found.consent) { (found.phone ? phoneRef : found.question ? questionRef : consentRef).current?.focus(); return; }
    setStatus("sending");
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestId.current }, body: JSON.stringify({ name: phone, channel: "phone", contact: phone, project: "custom", format: "kit", terrace: false, extras: [], question: text, attribution: getAttribution() }), signal: AbortSignal.timeout(15000) });
      const receipt: { accepted?: boolean; id?: string } = await response.json();
      if (!response.ok || receipt.accepted !== true || !receipt.id) throw new Error("No receipt");
      track({ event: "lead_accepted", project: "custom", format: "kit" });
      metrikaGoal("lead_accepted", { source: "faq", kind: "question" });
      setStatus("done");
    } catch {
      setSendFailed(true);
      setStatus("idle");
    }
  }

  if (status === "done") return <div className="lead-done" role="status"><span className="lead-done-icon"><IconCheck size={26} stroke={2.2} /></span><h3>Спасибо!</h3><p>{"Перезвоним на\u00a0"}{phone}{" и\u00a0ответим на\u00a0вопрос."}</p></div>;

  return <form className="lead-form faq-question" onSubmit={submit} noValidate>
    <div className="lead-field" data-filled={phone.length > 0} data-invalid={!!errors.phone}>
      <input ref={phoneRef} id={`${id}-phone`} value={phone} onChange={e => { setPhone(maskPhone(e.target.value)); setErrors(prev => ({ ...prev, phone: undefined })); }} type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${id}-phone-error` : undefined} />
      <label htmlFor={`${id}-phone`}>Телефон</label>
      {errors.phone && <span className="lead-error" id={`${id}-phone-error`} role="alert">{errors.phone}</span>}
    </div>
    <div className="lead-field" data-filled={question.length > 0} data-invalid={!!errors.question}>
      <textarea ref={questionRef} id={`${id}-question`} value={question} onChange={e => { setQuestion(e.target.value.slice(0, 400)); setErrors(prev => ({ ...prev, question: undefined })); }} rows={4} aria-invalid={!!errors.question} aria-describedby={errors.question ? `${id}-question-error` : undefined} />
      <label htmlFor={`${id}-question`}>Вопрос</label>
      {errors.question && <span className="lead-error" id={`${id}-question-error`} role="alert">{errors.question}</span>}
    </div>
    <button className="lead-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? <><IconLoader2 className="loading-icon" size={20} />Отправляем…</> : sendFailed ? <span role="alert">Не отправилось, ещё раз</span> : <>{"Обсудить вопрос"}<IconArrowRight size={20} /></>}</button>
    <label className="lead-consent" data-invalid={!!errors.consent}>
      <input ref={consentRef} type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setErrors(prev => ({ ...prev, consent: undefined })); }} aria-invalid={!!errors.consent} />
      <span>Соглашаюсь на <PrivacyLink>обработку персональных данных</PrivacyLink></span>
    </label>
  </form>;
}
