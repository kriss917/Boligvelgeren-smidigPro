import { Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { finnKriterium, ledigeBoliger } from '../data/boliger'
import { BoligGrid, BoligKort } from '../components/BoligKort'
import { Button } from '../components/Button'
import { Tag } from '../components/Chip'
import { PageTitle } from '../components/PageTitle'
import { RingOss } from '../components/RingOss'
import { ValgtBar } from '../components/ValgtBar'
import { match } from '../lib/match'
import { useApp } from '../state/context'

export function Passer() {
  const { kriterier } = useApp()

  if (kriterier.length === 0) {
    return (
      <div className="mx-auto max-w-xl">
        <PageTitle undertekst="Du har ikke valgt noe som er viktig for deg ennå.">Det som passer</PageTitle>
        <Button to="/viktig" full>
          Hva er viktig for deg?
        </Button>
      </div>
    )
  }

  const medMatch = ledigeBoliger.map((b) => ({ b, m: match(b, kriterier) }))
  const passer = medMatch.filter((x) => x.m.passer).map((x) => x.b)
  const nesten = medMatch.filter((x) => x.m.nesten).map((x) => x.b)

  return (
    <>
      <PageTitle undertekst="Boliger som oppfyller alt du har valgt">
        {passer.length} av {ledigeBoliger.length} boliger passer
      </PageTitle>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {kriterier.map((id) => (
          <Tag key={id} tone="mint">
            {finnKriterium(id).navn}
          </Tag>
        ))}
        <Link
          to="/viktig"
          className="inline-flex min-h-11 items-center px-2 font-semibold text-primary underline underline-offset-4"
        >
          Endre valg
        </Link>
      </div>

      <div className="mb-8">
        <Button to="/modell" icon={<Building2 size={22} aria-hidden />}>
          Se i modellen
        </Button>
      </div>

      {passer.length > 0 ? (
        <BoligGrid>
          {passer.map((b) => (
            <BoligKort key={b.id} bolig={b} />
          ))}
        </BoligGrid>
      ) : (
        <div className="rounded-2xl bg-sand p-6 text-center">
          <p className="text-lg font-bold">Ingen boliger oppfyller alt</p>
          <p className="mt-1 text-muted">Se på de som nesten passer, eller prøv å fjerne et kriterium.</p>
        </div>
      )}

      {nesten.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold">Nesten</h2>
          <p className="mb-4 text-muted">Disse oppfyller alt unntatt ett av valgene dine.</p>
          <BoligGrid>
            {nesten.map((b) => (
              <BoligKort key={b.id} bolig={b} visMangler />
            ))}
          </BoligGrid>
        </section>
      )}

      <RingOss />
      <ValgtBar />
    </>
  )
}
