"use client";
import { useState } from "react";
import Image from "next/image";
import { ProjectTrigger } from "./project-trigger";
import { CalculateButton } from "./lead-dialog";
import { areaGroups, formatMeters, formatPrice, projects } from "@/lib/data";
import { metrikaGoal } from "@/lib/metrika";

export function ProjectGrid() {
  const [groupId, setGroupId] = useState<(typeof areaGroups)[number]["id"]>("all");
  const group = areaGroups.find(g => g.id === groupId)!;
  const visible = projects.filter(group.test);
  return <>
    <div className="project-filter" role="group" aria-label="Площадь дома">
      {areaGroups.map(g => <button key={g.id} type="button" aria-pressed={g.id === groupId} onClick={() => { setGroupId(g.id); if (g.id !== groupId) metrikaGoal("catalog_filter_change", { group: g.id }); }}>{g.label}<span>{projects.filter(g.test).length}</span></button>)}
    </div>
    <ul className="project-grid">
      {visible.map(p => <li key={p.slug}><article className="project-tile">
        <div className="project-tile-image"><Image src={p.thumbnail} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1200px) 33vw, 480px" unoptimized /><CalculateButton className="credit-catalog-link" variant="ghost" project={p.slug} format="kit" source="credit-catalog" interest="Покупка в кредит" title="Условия покупки в кредит">Можно в кредит</CalculateButton></div>
        <div className="project-tile-body">
          <h3><ProjectTrigger project={p.slug} className="project-tile-trigger">{"Просто дача\u00a0"}<span className="name-mark">{p.area}</span></ProjectTrigger></h3>
          <span>{formatMeters(p.width)} × {formatMeters(p.depth)} м · {p.area} м²</span>
          <strong className="project-tile-price">от {formatPrice(p.prices.kit)}</strong>
        </div>
      </article></li>)}
    </ul>
    <div className="project-more">
      <CalculateButton
        variant="outline"
        source="custom"
        title={"Бесплатно разработаем проект под ваш бюджет"}
        note={"Учтём ваши пожелания к размерам, планировке и внешнему виду дачи. Подготовим проект и рассчитаем стоимость."}
        projectSlug="custom"
        submitLabel="Получить бесплатный проект"
        done="Свяжемся с вами, чтобы обсудить проект."
      >
        Ещё проекты
      </CalculateButton>
    </div>
  </>;
}
