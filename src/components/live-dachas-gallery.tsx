"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { Dialog } from "radix-ui";
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";

const galleryPhotos = [
  "Светлая деревянная дача с односкатной крышей",
  "Деревянный интерьер с диваном и настольным футболом",
  "Серая дача с открытой верандой",
  "Светлая дача с двумя лестницами",
  "Серая дача у забора, вид сбоку",
  "Голубая дача с бирюзовыми наличниками",
  "Светлая дача с верандой, вид сбоку",
  "Деревянная дача с двумя окнами на фасаде",
  "Деревянная дача с крытым крыльцом",
  "Деревянная дача с крыльцом, вид сбоку",
  "Дача с угловой верандой и деревянной лестницей",
  "Светлая дача с угловой верандой",
].map((alt, index) => ({
  alt,
  src: `/images/live-dachas/dacha-${String(index + 1).padStart(2, "0")}.webp`,
}));
const photos = [...galleryPhotos.slice(-1), ...galleryPhotos.slice(0, -1)];

export function LiveDachasGallery() {
  const [selected, setSelected] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastSwipe = useRef(0);
  const photo = photos[selected];

  useEffect(() => {
    const strip = thumbnails.current;
    const active = strip?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    if (strip && active) strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
  }, [selected]);

  function step(direction: number) {
    setSelected(index => (index + direction + photos.length) % photos.length);
  }

  function finishSwipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(touch.clientY - start.y)) return;
    lastSwipe.current = Date.now();
    step(dx < 0 ? 1 : -1);
  }

  return (
    <Dialog.Root open={viewerOpen} onOpenChange={setViewerOpen}>
      <div className="live-dachas-gallery" onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }}>
        <div className="live-dachas-slide" onTouchStart={event => {
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }} onTouchEnd={finishSwipe} onTouchCancel={() => { touchStart.current = null; }}>
          <button ref={opener} type="button" className="house-figure live-dachas-photo" aria-haspopup="dialog" onClick={() => {
            if (Date.now() - lastSwipe.current > 350) setViewerOpen(true);
          }}>
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 767px) 100vw, 1100px" />
          </button>
          <button type="button" className="live-dachas-viewer-prev" onClick={() => step(-1)} aria-label="Предыдущее фото"><IconChevronLeft /></button>
          <button type="button" className="live-dachas-viewer-next" onClick={() => step(1)} aria-label="Следующее фото"><IconChevronRight /></button>
        </div>
        <div ref={thumbnails} className="live-dachas-thumbs">
          {photos.map(({ src, alt }, index) => (
            <button type="button" key={src} aria-current={index === selected} aria-label={alt} onClick={() => setSelected(index)}>
              <Image src={src} alt="" fill sizes="80px" />
            </button>
          ))}
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="project-modal-overlay" />
        <Dialog.Content className="live-dachas-viewer" aria-describedby={undefined} onCloseAutoFocus={event => {
          event.preventDefault();
          opener.current?.focus();
        }} onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
          <Dialog.Title className="live-dachas-viewer-title">Просто дачи вживую</Dialog.Title>
          <Dialog.Close className="live-dachas-viewer-close" aria-label="Закрыть фото"><IconX /></Dialog.Close>
          <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 767px) 100vw, 1200px" loading="eager" />
          <button type="button" className="live-dachas-viewer-prev" onClick={() => step(-1)} aria-label="Предыдущее фото"><IconChevronLeft /></button>
          <button type="button" className="live-dachas-viewer-next" onClick={() => step(1)} aria-label="Следующее фото"><IconChevronRight /></button>
          <span className="live-dachas-viewer-count" aria-live="polite">{selected + 1} / {photos.length}</span>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
