import { useState, useRef, useEffect, useMemo, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { Button, Input } from '../../components/ui'
import type { TeknikBrew, LangkahBrew } from '../../db/types'
import { formatWaktu } from '../../lib/waktuBrew'
import styles from './ModalDoseSeduh.module.css'

interface ModalDoseSeduhProps {
  isOpen: boolean
  onClose: () => void
  resep: TeknikBrew
  onMulaiSeduh: (resepTerskalasi: TeknikBrew) => void
}

export function ModalDoseSeduh({
  isOpen,
  onClose,
  resep,
  onMulaiSeduh,
}: ModalDoseSeduhProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [doseStr, setDoseStr] = useState<string>(() => String(resep.doseGram || 15))

  // Sinkronkan nilai default dengan catatan saat modal dibuka
  useEffect(() => {
    if (isOpen) {
      setDoseStr(String(resep.doseGram || 15))
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus()
          inputRef.current.select()
        }
      }, 60)
      return () => clearTimeout(timer)
    }
  }, [isOpen, resep.doseGram])

  const originalDose = resep.doseGram || 0
  const parsedDose = parseFloat(doseStr)
  const currentDose = !isNaN(parsedDose) && parsedDose > 0 ? parsedDose : 0

  // Hitung target air asli dari langkah resep
  const originalMaxAir = useMemo(() => {
    return resep.langkah.reduce((max, l) => Math.max(max, l.targetAirGram || 0), 0)
  }, [resep.langkah])

  // Hitung rasio seduh acuan
  const rasio = originalDose > 0 && originalMaxAir > 0 ? originalMaxAir / originalDose : 0
  const rasioStr = rasio > 0 ? rasio.toFixed(1) : '-'

  // Faktor pengali skala
  const scaleFactor = originalDose > 0 && currentDose > 0 ? currentDose / originalDose : 1

  // Hitung total durasi asli
  const originalTotalDurasi = useMemo(() => {
    return resep.langkah.reduce((max, l, idx, arr) => {
      const next = arr[idx + 1]
      const end =
        l.selesaiDetik !== undefined
          ? l.selesaiDetik
          : next
            ? next.mulaiDetik
            : l.mulaiDetik + (l.durasiDetik || 45)
      return Math.max(max, end)
    }, 0)
  }, [resep.langkah])

  // Nilai hasil penyesuaian skala
  const scaledMaxAir = originalMaxAir > 0 && currentDose > 0 ? Math.round(originalMaxAir * scaleFactor) : 0
  const scaledTotalDurasi = Math.max(1, Math.round(originalTotalDurasi * scaleFactor))

  const handleQuickAdjust = (delta: number) => {
    const nextVal = Math.max(1, Math.round((currentDose + delta) * 10) / 10)
    setDoseStr(String(nextVal))
    if (inputRef.current) {
      inputRef.current.select()
    }
  }

  const handleResetToDefault = () => {
    setDoseStr(String(resep.doseGram || 15))
    if (inputRef.current) {
      inputRef.current.select()
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (currentDose <= 0) return

    // Bangun salinan langkah yang disesuaikan takaran air & waktunya
    let currentSecond = 0
    const scaledLangkah: LangkahBrew[] = resep.langkah.map((l, idx, arr) => {
      const next = arr[idx + 1]
      const origSelesai =
        l.selesaiDetik !== undefined
          ? l.selesaiDetik
          : next
            ? next.mulaiDetik
            : l.mulaiDetik + (l.durasiDetik || 45)
      const origDurasi = l.durasiDetik !== undefined ? l.durasiDetik : Math.max(1, origSelesai - l.mulaiDetik)

      // Skala durasi tiap langkah
      const scaledDurasi = Math.max(3, Math.round(origDurasi * scaleFactor))
      const scaledMulai = currentSecond
      const scaledSelesai = currentSecond + scaledDurasi
      currentSecond = scaledSelesai

      // Skala takaran air
      const scaledTargetAir =
        l.targetAirGram !== undefined
          ? Math.round(l.targetAirGram * scaleFactor)
          : undefined

      return {
        ...l,
        mulaiDetik: scaledMulai,
        selesaiDetik: scaledSelesai,
        durasiDetik: scaledDurasi,
        targetAirGram: scaledTargetAir,
      }
    })

    // Buat objek resep sementara untuk sesi seduh (tidak mengubah database)
    const scaledResep: TeknikBrew = {
      ...resep,
      doseGram: currentDose,
      langkah: scaledLangkah,
    }

    onMulaiSeduh(scaledResep)
  }

  const isDoseModified = currentDose > 0 && currentDose !== originalDose

  return (
    <Modal isOpen={isOpen} onClose={onClose} judul="Dose Seduh">
      <form onSubmit={handleSubmit} className={styles.content}>
        <div className={styles.intro}>
          <h2 className={styles.recipeName}>{resep.nama}</h2>
          <p className={styles.ratioHint}>
            Rasio acuan 1 : {rasioStr} {isDoseModified ? '• Takaran & waktu menyesuaikan otomatis' : '• Nilai default sesuai catatan'}
          </p>
        </div>

        {/* Input Dose dengan Autoblok */}
        <div className={styles.inputSection}>
          <div className={styles.inputWrapper}>
            <Input
              ref={inputRef}
              id="dose-seduh"
              type="number"
              step="any"
              min="1"
              max="500"
              value={doseStr}
              onChange={(e) => setDoseStr(e.target.value)}
              onFocus={(e) => e.target.select()}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className={styles.doseInput}
              aria-label="Dose kopi dalam gram"
              required
            />
            <span className={styles.unitSuffix}>gram</span>
          </div>

          {/* Quick Buttons untuk penyesuaian cepat */}
          <div className={styles.quickRow}>
            <button
              type="button"
              className={styles.quickBtn}
              onClick={() => handleQuickAdjust(-1)}
              title="Kurangi 1 gram"
            >
              -1g
            </button>
            <button
              type="button"
              className={styles.quickBtn}
              onClick={() => handleQuickAdjust(1)}
              title="Tambah 1 gram"
            >
              +1g
            </button>
            {isDoseModified && (
              <button
                type="button"
                className={styles.quickBtn}
                onClick={handleResetToDefault}
                title="Kembalikan ke catatan asli"
              >
                Reset ({originalDose}g)
              </button>
            )}
          </div>
        </div>

        {/* Live Preview Perubahan */}
        <div className={styles.previewCard} aria-live="polite">
          <div className={styles.previewGrid}>
            <div className={styles.previewItem}>
              <span className={styles.previewLabel}>Dose</span>
              <span className={styles.previewValue}>{currentDose > 0 ? currentDose : 0}g</span>
              <span className={styles.previewSub}>
                {isDoseModified ? `Catatan: ${originalDose}g` : 'Sesuai catatan'}
              </span>
            </div>

            <div className={styles.previewItem}>
              <span className={styles.previewLabel}>Target Air</span>
              <span className={styles.previewValue}>{scaledMaxAir}g</span>
              <span className={styles.previewSub}>1 : {rasioStr}</span>
            </div>

            <div className={styles.previewItem}>
              <span className={styles.previewLabel}>Estimasi</span>
              <span className={styles.previewValue}>{formatWaktu(scaledTotalDurasi)}</span>
              <span className={styles.previewSub}>
                {isDoseModified ? `${Math.round(scaleFactor * 100)}% durasi` : 'Normal'}
              </span>
            </div>
          </div>
        </div>

        <p className={styles.ratioNote}>
          Perubahan dose ini hanya berlaku untuk sesi seduh saat ini dan tidak mengubah data catatan resep.
        </p>

        {/* Tombol Aksi 1 Kata */}
        <div className={styles.actions}>
          <Button
            type="button"
            varian="secondary"
            onClick={onClose}
            className={styles.actionBtn}
          >
            Batal
          </Button>
          <Button
            type="submit"
            varian="primary"
            disabled={currentDose <= 0}
            className={styles.actionBtn}
          >
            Seduh
          </Button>
        </div>
      </form>
    </Modal>
  )
}

