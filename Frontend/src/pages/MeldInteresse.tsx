import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { finnBolig } from '../data/boliger'
import { BackLink } from '../components/BackLink'
import { BuildingIcon } from '../components/BuildingIcon'
import { Button } from '../components/Button'
import { InfoBox } from '../components/InfoBox'
import { PageTitle } from '../components/PageTitle'
import { TextInput } from '../components/TextInput'
import { kr } from '../lib/format'
import { useApp } from '../state/context'

interface Feil {
  navn?: string
  telefon?: string
}

function valider(navn: string, telefon: string): Feil {
  const feil: Feil = {}
  if (!navn.trim()) feil.navn = 'Skriv inn navnet ditt'
  const siffer = telefon.replace(/\s/g, '')
  if (!siffer) feil.telefon = 'Skriv inn telefonnummeret ditt'
  else if (!/^\d{8}$/.test(siffer)) feil.telefon = 'Telefonnummeret må ha 8 siffer'
  return feil
}

export function MeldInteresse() {
  const { valgte, fjernValgt, sendInteresse } = useApp()
  const navigate = useNavigate()
  const [navn, setNavn] = useState('')
  const [telefon, setTelefon] = useState('')
  const [forsokt, setForsokt] = useState(false)

  const boliger = valgte.map((id) => finnBolig(id)!).filter(Boolean)
  const feil = forsokt ? valider(navn, telefon) : {}

  const send = (e: FormEvent) => {
    e.preventDefault()
    setForsokt(true)
    const f = valider(navn, telefon)
    if (f.navn || f.telefon) {
      document.getElementById(f.navn ? 'felt-navn' : 'felt-telefon')?.querySelector('input')?.focus()
      return
    }
    sendInteresse(navn.trim(), telefon.replace(/\s/g, ''))
    navigate('/takk')
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink />
      <PageTitle undertekst="Gratis og ikke bindende">Meld interesse</PageTitle>

      {boliger.length === 0 ? (
        <div className="rounded-2xl bg-sand p-6 text-center">
          <p className="text-lg font-bold">Du har ikke valgt noen boliger ennå</p>
          <p className="mt-1 mb-5 text-muted">Huk av boksen på en bolig for å velge den.</p>
          <Button to="/">Se alle boliger</Button>
        </div>
      ) : (
        <>
          <section aria-labelledby="valgte-tittel">
            <h2 id="valgte-tittel" className="mb-3 text-xl font-extrabold">
              Dine valgte boliger ({boliger.length})
            </h2>
            <ul className="flex flex-col gap-3">
              {boliger.map((b) => (
                <li key={b.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-sky">
                    <BuildingIcon etasje={b.etasje} kolonne={b.kolonne} className="h-11" />
                  </span>
                  <div className="flex-1">
                    <p className="text-lg font-extrabold">{b.id}</p>
                    <p className="text-muted">
                      {b.rom} rom · {kr(b.pris)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Fjern ${b.id}`}
                    onClick={() => fjernValgt(b.id)}
                    className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
                  >
                    <X size={22} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={send} noValidate className="mt-8 flex flex-col gap-5">
            <div id="felt-navn">
              <TextInput
                label="Navn"
                placeholder="Ola Nordmann"
                autoComplete="name"
                value={navn}
                onChange={(e) => setNavn(e.target.value)}
                feil={feil.navn}
              />
            </div>
            <div id="felt-telefon">
              <TextInput
                label="Telefon"
                placeholder="900 00 000"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
                feil={feil.telefon}
              />
            </div>

            <InfoBox>
              <strong>Ikke bindende.</strong> Du forplikter deg ikke til noe.
            </InfoBox>

            <div>
              <Button type="submit" variant="cta" full>
                Meld interesse
              </Button>
              <p className="mt-2 text-center text-muted">Vi tar kontakt innen 2 dager</p>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
