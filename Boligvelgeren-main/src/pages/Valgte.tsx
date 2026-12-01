import { finnBolig } from '../data/boliger'
import { BoligGrid, BoligKort } from '../components/BoligKort'
import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import { useApp } from '../state/context'

export function Valgte() {
  const { valgte } = useApp()
  const boliger = valgte.map((id) => finnBolig(id)!).filter(Boolean)

  return (
    <>
      <PageTitle undertekst="Boligene du har valgt">Valgte boliger ({boliger.length})</PageTitle>
      {boliger.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl bg-sand p-6 text-center">
          <p className="text-lg font-bold">Du har ikke valgt noen boliger ennå</p>
          <p className="mt-1 mb-5 text-muted">Huk av boksen på en bolig for å velge den.</p>
          <Button to="/">Se alle boliger</Button>
        </div>
      ) : (
        <>
          <BoligGrid>
            {boliger.map((b) => (
              <BoligKort key={b.id} bolig={b} />
            ))}
          </BoligGrid>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {boliger.length >= 2 && (
              <Button to="/sammenlign" variant="secondary">
                Sammenlign {boliger.length} boliger
              </Button>
            )}
            <Button to="/meld-interesse">Meld interesse</Button>
          </div>
        </>
      )}
    </>
  )
}
