import { finnBolig } from '../data/boliger'
import { BackLink } from '../components/BackLink'
import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import { Sammenligning } from '../components/Sammenligning'
import { useApp } from '../state/context'

export function SammenlignSide() {
  const { valgte } = useApp()
  const boliger = valgte.map((id) => finnBolig(id)!).filter(Boolean)

  return (
    <>
      <BackLink />
      <PageTitle undertekst="Den beste verdien i hver rad er markert i grønt">Sammenlign</PageTitle>

      {boliger.length < 2 ? (
        <div className="mx-auto max-w-xl rounded-2xl bg-sand p-6 text-center">
          <p className="text-lg font-bold">Velg minst to boliger</p>
          <p className="mt-1 mb-5 text-muted">
            {boliger.length === 1
              ? `Du har valgt ${boliger[0].id}. Trykk på hjertet på én bolig til.`
              : 'Trykk på hjertet på boligene du vil sammenligne.'}
          </p>
          <Button to="/">Se alle boliger</Button>
        </div>
      ) : (
        <>
          <Sammenligning boliger={boliger} />
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button to="/" variant="secondary">
              Se flere boliger
            </Button>
            <Button to="/meld-interesse">Meld interesse for {boliger.length} boliger</Button>
          </div>
        </>
      )}
    </>
  )
}
