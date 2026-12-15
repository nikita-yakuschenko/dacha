import { ProjectGrid } from "@/components/project-grid";
import { LiveDachasGallery } from "@/components/live-dachas-gallery";
import { ScrollTo } from "@/components/scroll-to";
import { FaqList } from "@/components/faq-list";
import { IconArrowDown, IconBox, IconCalendarCheck, IconLockCheck } from "@tabler/icons-react";
import { CalculateButton } from "@/components/lead-dialog";
import { HouseImage } from "@/components/house-image";
import { BuyPhoneForm, FaqQuestionForm, ProjectLeadForm } from "@/components/project-lead-form";
import { faq } from "@/lib/data";
import { SpecKit } from "@/components/spec-kit";
import { ProcessSteps } from "@/components/process-steps";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() { return <main id="main">
  <section className="container hero" aria-labelledby="hero-title"><div className="hero-main"><div className="hero-copy"><h1 id="hero-title"><span className="hero-title-line">Своя <span className="name-mark">дача</span></span>{" "}<span className="hero-title-line">по выгодной цене</span></h1><p className="hero-description"><strong>Дома из мини-бруса для дачного сезона.</strong>Бесплатное хранение до начала строительства.</p><div className="hero-actions"><CalculateButton
    source="hero"
    title="Зафиксировать цену"
    note="Заключите договор сейчас, и мы сохраним за вами текущую цену на дачу и согласуем удобные для вас условия оплаты."
    submitLabel="Отправить заявку"
    done="Обсудим ваш проект и ответим на вопросы."
  >Зафиксировать цену</CalculateButton><ScrollTo to="projects" className="text-link">Выбрать свою дачу<IconArrowDown size={18} /></ScrollTo></div>
    <div className="credit-hero-line"><strong>Дачу можно купить в кредит от 10%</strong><p>Для покупки в кредит сообщите об этом менеджеру по телефону или выберите покупку в кредит, оформляя заявку.</p></div>
    <ul className="hero-facts">
      <li><IconBox aria-hidden="true" /><span>Бесплатное <span className="hero-footnote-reference">хранение<sup><ScrollTo className="hero-footnote-link" to="hero-storage-note" aria-label="Уточнить срок бесплатного хранения">*</ScrollTo></sup></span></span></li>
      <li><IconLockCheck aria-hidden="true" /><span>Фиксация <span className="hero-fact-phrase">выгодной цены</span></span></li>
      <li><IconCalendarCheck aria-hidden="true" /><span>Готовность к <span className="hero-fact-phrase">дачному сезону</span></span></li>
    </ul>
  </div><HouseImage priority src="/images/hero-garden.webp" sizes="(max-width: 767px) 100vw, 1440px" className="hero-image" /></div>
    <p id="hero-storage-note" className="hero-footnote" tabIndex={-1}>* До начала строительства.</p>
    {/* <QuickProjects /> — временно отключено до доработки мобильной версии */}
  </section>
  <section id="projects" className="container section" aria-labelledby="projects-title"><div className="section-heading"><h2 id="projects-title">Просто дачи</h2></div><ProjectGrid /></section>
  <section className="container credit-editorial" aria-labelledby="credit-title"><div><span className="credit-eyebrow">Способ оплаты</span><h2 id="credit-title">Выбранную дачу можно купить в кредит</h2><p>Выберите проект и комплектацию. Условия покупки в кредит обсудим отдельно.</p></div><CalculateButton source="credit-editorial" interest="Покупка в кредит" title="Условия покупки в кредит">Узнать условия кредита</CalculateButton></section>
  <section id="live-dachas" className="container section" aria-labelledby="live-dachas-title">
    <div className="section-heading"><h2 id="live-dachas-title">Просто дачи вживую</h2></div>
    <LiveDachasGallery />
  </section>
  <section id="specification" className="section section-tint"><div className="container"><div className="spec-intro"><h2>Простой набор</h2><CalculateButton source="specification">Обсудить комплектацию</CalculateButton></div><SpecKit /></div></section>
  <section id="calculation" tabIndex={-1} className="container section calc-section">
    <div className="section-heading"><h2>Зафиксируйте выгодную цену</h2></div>
    <div className="calc-layout">
      <HouseImage className="calc-image" />
      <div className="lead-panel calc-lead">
        <h3>Бесплатное хранение<br />до начала строительства</h3>
        <p>Оставьте ваши контакты, мы закрепим за вами цену и предоставим бесплатное хранение до старта строительства</p>
        <ProjectLeadForm source="page" submitLabel="Зафиксировать цену" done="Свяжемся с вами и обсудим условия фиксации цены." />
      </div>
    </div>
  </section>
  <section className="container section process-section"><h2>Просто пять шагов</h2><ProcessSteps /></section>
  <section id="faq" className="container section faq-section"><div className="faq-main"><h2>Просто отвечаем</h2><p className="intro">То, что важно знать до выбора дома.</p><FaqList items={faq} /></div><div className="lead-panel faq-ask"><h3>Свой вопрос</h3><FaqQuestionForm /></div></section>
  <section className="container final-section"><div><div className="final-stack"><h2>Есть участок?<br />Просто купи дачу!</h2><BuyPhoneForm /></div></div><HouseImage /></section>
</main>; }
